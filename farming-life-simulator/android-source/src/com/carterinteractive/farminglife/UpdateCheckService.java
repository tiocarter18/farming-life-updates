package com.carterinteractive.farminglife;
import android.app.job.JobParameters;
import android.app.job.JobService;
/** OS-scheduled update check, independent of the WebView and its game session. */
public class UpdateCheckService extends JobService {
    private volatile boolean cancelled;
    @Override public boolean onStartJob(final JobParameters params){
        cancelled=false;
        new Thread(new Runnable(){public void run(){try{UpdateManager.Release r=UpdateManager.fetch(UpdateCheckService.this);if(!cancelled)UpdateManager.notifyRelease(UpdateCheckService.this,r);}catch(Exception e){android.util.Log.w("CarterUpdates","Background check unavailable",e);}finally{if(!cancelled)jobFinished(params,false);}}},"carter-background-update").start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params){cancelled=true;return true;}
}
