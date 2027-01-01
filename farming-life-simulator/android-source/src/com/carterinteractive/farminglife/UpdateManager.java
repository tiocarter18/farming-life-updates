package com.carterinteractive.farminglife;

import android.Manifest;
import android.app.*;
import android.app.job.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.os.PersistableBundle;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.view.View;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Locale;
import javax.net.ssl.HttpsURLConnection;

/** HTTPS update manifest + strictly verified same-publisher APK installation. */
public final class UpdateManager {
    static final String PREFS="carter_updates", PACKAGE="com.carterinteractive.farminglife", CHANNEL="game_updates";
    static final int JOB_ID=83007, NOTIFICATION_ID=83008;
    static final long MAX_APK=100L*1024*1024;
    static final String VERSION_JSON="latest.json";
    final MainActivity activity;
    final android.os.Handler handler=new android.os.Handler(android.os.Looper.getMainLooper());
    private volatile boolean busy=false;
    private volatile String status="Configure o endereço de atualizações na Vercel.";
    private volatile String stage="idle";
    private volatile int progress=0;
    private volatile Release latest;
    private long lastCheck=0;
    private int announced=0;
    private boolean stopped=false;
    UpdateManager(MainActivity a){activity=a;}
    static final class Release {
        final int code; final String name,sha,notes; final URL apk;
        Release(int c,String n,URL u,String h,String desc){code=c;name=n;apk=u;sha=h;notes=desc;}
    }
    static android.content.SharedPreferences prefs(Context c){return c.getSharedPreferences(PREFS,Context.MODE_PRIVATE);}
    static int installedCode(Context c){try{PackageInfo p=c.getPackageManager().getPackageInfo(c.getPackageName(),0);return Build.VERSION.SDK_INT>=28?(int)p.getLongVersionCode():p.versionCode;}catch(Exception e){return 0;}}
    static String installedName(Context c){try{return c.getPackageManager().getPackageInfo(c.getPackageName(),0).versionName;}catch(Exception e){return "";}}
    static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(Locale.US,"%02x",x&255));return s.toString();}
    static boolean sameOrigin(URL a,URL b){int pa=a.getPort()<0?a.getDefaultPort():a.getPort(),pb=b.getPort()<0?b.getDefaultPort():b.getPort();return a.getProtocol().equalsIgnoreCase(b.getProtocol())&&a.getHost().equalsIgnoreCase(b.getHost())&&pa==pb;}
    static URL https(String input)throws Exception{
        URL u=new URL(input);if(!"https".equalsIgnoreCase(u.getProtocol())||u.getHost().isEmpty()||u.getUserInfo()!=null||u.getRef()!=null)throw new IOException("Use um endereço HTTPS válido.");
        return u;
    }
    static String normalizeServer(String input)throws Exception{
        String text=input.trim();if(text.isEmpty())return "";
        URL u=https(text);if(u.getQuery()!=null)throw new IOException("Remova os parâmetros do endereço.");
        String path=u.getPath();if(path==null||path.isEmpty()||path.equals("/"))return u.getProtocol()+"://"+u.getAuthority()+"/"+VERSION_JSON;
        if(path.endsWith(".json"))return u.toExternalForm();
        return u.toExternalForm()+(path.endsWith("/")?"":"/")+VERSION_JSON;
    }
    static HttpsURLConnection connect(URL u)throws Exception{
        HttpsURLConnection c=(HttpsURLConnection)u.openConnection();c.setConnectTimeout(12000);c.setReadTimeout(22000);c.setInstanceFollowRedirects(false);c.setRequestProperty("User-Agent","Carter-Farming-Life-Updates/1.0");c.setRequestProperty("Cache-Control","no-cache");c.setUseCaches(false);c.setRequestMethod("GET");
        int code=c.getResponseCode();if(code!=200){c.disconnect();throw new IOException("Servidor respondeu HTTP "+code+".");}return c;
    }
    static byte[] readBounded(InputStream in,int max)throws Exception{
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[4096];int n;try{while((n=in.read(buffer))!=-1){if(out.size()+n>max)throw new IOException("Manifesto muito grande.");out.write(buffer,0,n);}}finally{in.close();}return out.toByteArray();
    }
    static Release fetch(Context context)throws Exception{
        String address=prefs(context).getString("server","");if(address.isEmpty())return null;
        URL base=https(address);HttpsURLConnection c=connect(base);try{
            JSONObject j=new JSONObject(new String(readBounded(c.getInputStream(),65536),"UTF-8"));
            int version=j.getInt("versionCode");String name=j.getString("versionName"),sha=j.getString("sha256").toLowerCase(Locale.US),notes=j.optString("notes","");
            if(version<=0||version>1000000000||name.length()>40||!sha.matches("[0-9a-f]{64}"))throw new IOException("Manifesto inválido.");
            URL apk=https(new URL(base,j.getString("apk")).toExternalForm());
            if(!sameOrigin(base,apk)||!apk.getPath().toLowerCase(Locale.US).endsWith(".apk"))throw new IOException("O APK deve estar no mesmo servidor HTTPS.");
            return new Release(version,name,apk,sha,notes.length()>500?notes.substring(0,500):notes);
        }finally{c.disconnect();}
    }
    static File verifiedFile(Context c){return new File(new File(c.getCacheDir(),"updates"),"verified.apk");}
    static int archiveCode(PackageInfo p){return Build.VERSION.SDK_INT>=28?(int)p.getLongVersionCode():p.versionCode;}
    static String[] signerHashes(PackageInfo p)throws Exception{
        Signature[] signatures;if(Build.VERSION.SDK_INT>=28){if(p.signingInfo==null)return new String[0];signatures=p.signingInfo.getApkContentsSigners();}else signatures=p.signatures;
        if(signatures==null)return new String[0];String[] hashes=new String[signatures.length];for(int i=0;i<signatures.length;i++)hashes[i]=hex(MessageDigest.getInstance("SHA-256").digest(signatures[i].toByteArray()));Arrays.sort(hashes);return hashes;
    }
    static void verify(Context context,File f,int expectedCode,String sha)throws Exception{
        if(!f.isFile()||f.length()==0||f.length()>MAX_APK)throw new IOException("Arquivo inválido.");
        MessageDigest md=MessageDigest.getInstance("SHA-256");InputStream in=new FileInputStream(f);try{byte[] buf=new byte[32768];int n;while((n=in.read(buf))!=-1)md.update(buf,0,n);}finally{in.close();}
        if(!MessageDigest.isEqual(md.digest(),fromHex(sha)))throw new IOException("A integridade do APK não confere.");
        PackageManager pm=context.getPackageManager();int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
        PackageInfo current=pm.getPackageInfo(context.getPackageName(),flags),candidate=pm.getPackageArchiveInfo(f.getAbsolutePath(),flags);
        if(candidate==null||!context.getPackageName().equals(candidate.packageName)||archiveCode(candidate)!=expectedCode||archiveCode(candidate)<=installedCode(context))throw new IOException("Pacote ou versão incorreta.");
        String[] trusted=signerHashes(current),incoming=signerHashes(candidate);if(trusted.length==0||!Arrays.equals(trusted,incoming))throw new IOException("A assinatura do APK não corresponde à do jogo.");
    }
    static byte[] fromHex(String s)throws IOException{if(s==null||!s.matches("[0-9a-f]{64}"))throw new IOException("Hash inválido.");byte[] bytes=new byte[32];for(int i=0;i<32;i++)bytes[i]=(byte)Integer.parseInt(s.substring(i*2,i*2+2),16);return bytes;}
    static void schedule(Context c){
        if(prefs(c).getString("server","").isEmpty())return;
        JobScheduler js=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);if(js==null)return;
        for(JobInfo pending:js.getAllPendingJobs())if(pending.getId()==JOB_ID)return;
        JobInfo.Builder job=new JobInfo.Builder(JOB_ID,new ComponentName(c,UpdateCheckService.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true);
        if(Build.VERSION.SDK_INT>=24)job.setPeriodic(60L*60*1000L,15L*60*1000L);else job.setPeriodic(60L*60*1000L);
        js.schedule(job.build());
    }
    static boolean notificationAllowed(Context c){
        if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return false;
        NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);return nm!=null&&(Build.VERSION.SDK_INT<24||nm.areNotificationsEnabled());
    }
    static void notifyRelease(Context c,Release r){
        if(r==null||r.code<=installedCode(c)||r.code<=prefs(c).getInt("lastNotified",0)||!notificationAllowed(c))return;
        NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);if(nm==null)return;
        if(Build.VERSION.SDK_INT>=26){NotificationChannel channel=new NotificationChannel(CHANNEL,"Atualizações do jogo",NotificationManager.IMPORTANCE_DEFAULT);channel.setDescription("Novas versões do Farming Life Simulator");nm.createNotificationChannel(channel);}
        Intent open=new Intent(c,MainActivity.class);open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);open.putExtra("showUpdate",true);
        PendingIntent pi=PendingIntent.getActivity(c,821,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL):new Notification.Builder(c);
        b.setSmallIcon(android.R.drawable.stat_sys_download_done).setContentTitle("Nova atualização disponível").setContentText("Farming Life Simulator "+r.name+" — toque para baixar.").setContentIntent(pi).setAutoCancel(true).setPriority(Notification.PRIORITY_DEFAULT);
        nm.notify(NOTIFICATION_ID,b.build());prefs(c).edit().putInt("lastNotified",r.code).apply();
    }
    void requestNotificationPermission(){
        if(Build.VERSION.SDK_INT>=33&&activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},808);}
        else if(!notificationAllowed(activity)){Intent i=new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);i.putExtra(Settings.EXTRA_APP_PACKAGE,activity.getPackageName());try{activity.startActivity(i);}catch(Exception ignored){}}
        else {status="Notificações de atualização ativadas.";publish();if(latest!=null)notifyRelease(activity,latest);}
    }
    void start(){schedule(activity);check(false);handler.postDelayed(periodic,30L*60*1000);}
    private final Runnable periodic=new Runnable(){public void run(){if(stopped)return;check(false);handler.postDelayed(this,30L*60*1000);}};
    void destroy(){stopped=true;handler.removeCallbacks(periodic);}
    void serverDialog(){
        final android.widget.EditText input=new android.widget.EditText(activity);input.setSingleLine(true);input.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);input.setHint("https://seu-projeto.vercel.app");input.setText(prefs(activity).getString("server",""));
        final AlertDialog d=new AlertDialog.Builder(activity).setTitle("Servidor de atualizações").setMessage("Cole o endereço HTTPS de produção da Vercel (ou o endereço de latest.json). Deixe em branco para desativar.").setView(input).setNegativeButton("Cancelar",null).setPositiveButton("Salvar",null).create();
        d.setOnShowListener(new DialogInterface.OnShowListener(){public void onShow(DialogInterface dialog){d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(new View.OnClickListener(){public void onClick(android.view.View v){try{
            if(busy){input.setError("Aguarde a verificação atual.");return;}
            String normalized=normalizeServer(input.getText().toString());prefs(activity).edit().putString("server",normalized).remove("lastNotified").apply();latest=null;announced=0;lastCheck=0;invalidateDownload();d.dismiss();
            if(normalized.isEmpty()){JobScheduler js=(JobScheduler)activity.getSystemService(Context.JOB_SCHEDULER_SERVICE);if(js!=null)js.cancel(JOB_ID);stage="idle";status="Servidor não configurado.";publish();return;}
            schedule(activity);check(true);requestNotificationPermission();
        }catch(Exception ex){input.setError("Informe um endereço HTTPS válido.");}}});}});d.show();
    }
    void invalidateDownload(){verifiedFile(activity).delete();prefs(activity).edit().remove("verifiedVersion").remove("verifiedSha").apply();}
    void check(final boolean manual){
        if(stopped||busy)return;
        if(prefs(activity).getString("server","").isEmpty()){stage="idle";status="Configure o endereço de atualizações na Vercel.";publish();return;}
        long now=System.currentTimeMillis();if(!manual&&now-lastCheck<60000)return;lastCheck=now;busy=true;stage="checking";status="Verificando novas versões...";publish();
        new Thread(new Runnable(){public void run(){try{
            Release release=fetch(activity);latest=release;
            if(release!=null&&release.code>installedCode(activity)){boolean cached=verifiedFile(activity).isFile()&&prefs(activity).getInt("verifiedVersion",0)==release.code&&prefs(activity).getString("verifiedSha","").equals(release.sha);stage=cached?"ready":"available";status=cached?"APK baixado. Pronto para instalar.":"Nova versão "+release.name+" disponível.";notifyRelease(activity,release);if(release.code>announced){announced=release.code;}}
            else{stage="current";status="Você está na versão mais recente.";invalidateDownload();}
        }catch(Exception e){stage=latest!=null&&latest.code>installedCode(activity)?"available":"error";status="Não foi possível consultar o servidor. Verifique a internet e o endereço.";android.util.Log.w("CarterUpdates","Update check failed",e);}finally{busy=false;publish();}}},"carter-update-check").start();
    }
    void beginDownload(){
        final Release r=latest;if(busy||r==null||r.code<=installedCode(activity))return;
        new AlertDialog.Builder(activity).setTitle("Baixar atualização "+r.name+"?").setMessage("O APK será baixado e verificado. O Android pedirá sua confirmação antes de instalar. Seu progresso permanece no aplicativo.").setNegativeButton("Cancelar",null).setPositiveButton("Baixar",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int which){download(r);}}).show();
    }
    private void download(final Release r){
        if(busy)return;busy=true;progress=0;stage="downloading";status="Baixando atualização...";publish();
        new Thread(new Runnable(){public void run(){
            File out=verifiedFile(activity),tmp=new File(out.getParentFile(),"partial.apk");try{
                out.getParentFile().mkdirs();invalidateDownload();tmp.delete();
                HttpsURLConnection connection=connect(r.apk);try{
                    long length=connection.getContentLength();if(length>MAX_APK)throw new IOException("APK excede o limite de 100 MB.");
                    InputStream in=connection.getInputStream();FileOutputStream stream=new FileOutputStream(tmp);try{byte[] b=new byte[32768];long bytes=0;int n,last=-1;while((n=in.read(b))!=-1){bytes+=n;if(bytes>MAX_APK)throw new IOException("APK muito grande.");stream.write(b,0,n);int p=length>0?(int)(bytes*100/length):0;if(p>=last+3){progress=Math.min(99,p);last=p;publish();}}stream.getFD().sync();}finally{in.close();stream.close();}
                }finally{connection.disconnect();}
                status="Verificando assinatura e integridade...";stage="verifying";publish();verify(activity,tmp,r.code,r.sha);
                if(!tmp.renameTo(out))throw new IOException("Não foi possível salvar o APK.");
                prefs(activity).edit().putInt("verifiedVersion",r.code).putString("verifiedSha",r.sha).apply();progress=100;stage="ready";status="APK verificado. Pronto para instalar.";
            }catch(Exception e){tmp.delete();out.delete();stage="available";status="Download não concluído ou APK não verificado. Tente novamente.";android.util.Log.w("CarterUpdates","Download failed",e);}
            finally{busy=false;publish();}
        }},"carter-update-download").start();
    }
    void install(){
        if(busy||!"ready".equals(stage))return;
        if(Build.VERSION.SDK_INT>=26&&!activity.getPackageManager().canRequestPackageInstalls()){
            new AlertDialog.Builder(activity).setTitle("Autorizar instalação").setMessage("O Android exige autorização para instalar uma atualização fora da loja. Ative Permitir desta fonte apenas para Farming Life Simulator. Depois, volte ao jogo e toque em Instalar atualização.").setNegativeButton("Cancelar",null).setPositiveButton("Abrir configurações",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){try{activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));}catch(Exception e){status="Abra as configurações do Android e autorize a instalação.";publish();}}}).show();return;
        }
        busy=true;stage="verifying";status="Conferindo o APK antes de instalar...";publish();
        new Thread(new Runnable(){public void run(){try{
            File f=verifiedFile(activity);int version=prefs(activity).getInt("verifiedVersion",0);String sha=prefs(activity).getString("verifiedSha","");verify(activity,f,version,sha);
            activity.runOnUiThread(new Runnable(){public void run(){busy=false;stage="ready";status="Confirme a instalação no Android.";publish();activity.saveGameForUpdate();try{Intent i=new Intent(Intent.ACTION_VIEW);i.setDataAndType(Uri.parse("content://"+PACKAGE+".updates/install.apk"),"application/vnd.android.package-archive");i.setFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);activity.startActivity(i);}catch(Exception e){status="O instalador do Android não está disponível.";publish();}}});
        }catch(Exception e){invalidateDownload();busy=false;stage="available";status="O APK não passou na verificação. Baixe novamente.";publish();}}},"carter-update-install").start();
    }
    synchronized String json(){
        try{JSONObject o=new JSONObject();o.put("currentVersion",installedName(activity));o.put("currentCode",installedCode(activity));o.put("server",prefs(activity).getString("server",""));o.put("status",status);o.put("stage",stage);o.put("progress",progress);o.put("busy",busy);o.put("notifications",notificationAllowed(activity));Release r=latest;if(r!=null&&r.code>installedCode(activity)){o.put("available",true);o.put("version",r.name);o.put("versionCode",r.code);o.put("notes",r.notes);}else o.put("available",false);return o.toString();}catch(Exception e){return "{}";}
    }
    void publish(){if(!stopped)activity.publishUpdate(json());}
    public final class Bridge {
        @JavascriptInterface public String getState(){return json();}
        @JavascriptInterface public void configure(){activity.runOnUiThread(new Runnable(){public void run(){serverDialog();}});}
        @JavascriptInterface public void check(){activity.runOnUiThread(new Runnable(){public void run(){UpdateManager.this.check(true);}});}
        @JavascriptInterface public void download(){activity.runOnUiThread(new Runnable(){public void run(){beginDownload();}});}
        @JavascriptInterface public void install(){activity.runOnUiThread(new Runnable(){public void run(){UpdateManager.this.install();}});}
        @JavascriptInterface public void notifications(){activity.runOnUiThread(new Runnable(){public void run(){requestNotificationPermission();}});}
    }
}
