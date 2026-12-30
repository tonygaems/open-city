package c.city;
import java.io.*; import java.net.*; import java.security.MessageDigest; import java.util.*; import java.util.regex.*;
public class Updater {
 public interface Progress{void on(long done,long total,long bytesPerSec,String file);}
 public volatile boolean paused; final String base; final File dir; final Progress ui;
 public Updater(String base,File dir,Progress ui){this.base=base;this.dir=dir;this.ui=ui;dir.mkdirs();}
 static class F{String n,h;long s;}
 static String sha(File f)throws Exception{MessageDigest d=MessageDigest.getInstance("SHA-256");InputStream i=new FileInputStream(f);byte[] b=new byte[65536];int n;while((n=i.read(b))>0)d.update(b,0,n);i.close();
  StringBuilder s=new StringBuilder();for(byte x:d.digest())s.append(String.format("%02x",x&255));return s.toString();}
 HttpURLConnection open(String name,long from)throws IOException{HttpURLConnection c=(HttpURLConnection)new URL(base+name+"?t="+System.currentTimeMillis()).openConnection();c.setConnectTimeout(8000);c.setReadTimeout(15000);c.setRequestProperty("Accept-Encoding","identity");if(from>0)c.setRequestProperty("Range","bytes="+from+"-");return c;}
 /** returns the installed version after the run; throws if anything failed (old files stay untouched) */
 public int run(int installed)throws Exception{
  HttpURLConnection c=open("manifest.json",0);if(c.getResponseCode()!=200)throw new IOException("manifest "+c.getResponseCode());
  ByteArrayOutputStream o=new ByteArrayOutputStream();InputStream in=c.getInputStream();byte[] b=new byte[65536];int n;while((n=in.read(b))>0)o.write(b,0,n);in.close();String j=o.toString("UTF-8");
  Matcher v=Pattern.compile("\"version\"\\s*:\\s*(\\d+)").matcher(j);if(!v.find())throw new IOException("bad manifest");int ver=Integer.parseInt(v.group(1));if(ver<installed)return installed;
  List<F> need=new ArrayList<F>();long total=0,done=0;
  Matcher m=Pattern.compile("\\{\\s*\"n\"\\s*:\\s*\"([A-Za-z0-9_-]+\\.[A-Za-z0-9]+)\"\\s*,\\s*\"s\"\\s*:\\s*(\\d+)\\s*,\\s*\"h\"\\s*:\\s*\"([0-9a-f]{64})\"\\s*\\}").matcher(j);
  while(m.find()){F f=new F();f.n=m.group(1);f.s=Long.parseLong(m.group(2));f.h=m.group(3);File cur=new File(dir,f.n);if(cur.length()==f.s&&sha(cur).equals(f.h))continue;need.add(f);total+=f.s;}
  for(F f:need)done+=Math.min(f.s,new File(dir,f.n+".part").length());
  if(total-done>dir.getUsableSpace())throw new IOException("space "+(total-done));
  long t0=System.currentTimeMillis(),got=0,last=0;
  for(F f:need){File part=new File(dir,f.n+".part");int tries=0;
   while(true){try{if(part.length()>f.s){done-=f.s;part.delete();}
     if(part.length()<f.s){long from=part.length();HttpURLConnection h=open(f.n,from);int code=h.getResponseCode();if(code!=200&&code!=206)throw new IOException("http "+code);
      if(code==200&&from>0){done-=from;}
      InputStream i=h.getInputStream();OutputStream w=new FileOutputStream(part,code==206);
      try{while((n=i.read(b))>0){while(paused)Thread.sleep(100);w.write(b,0,n);done+=n;got+=n;long now=System.currentTimeMillis();if(now-last>200){last=now;ui.on(done,total,got*1000/Math.max(1,now-t0),f.n);}}}finally{w.close();i.close();}}
     if(part.length()!=f.s)throw new IOException("short");
     if(!sha(part).equals(f.h)){done-=part.length();part.delete();throw new IOException("sha "+f.n);}
     break;}catch(IOException e){if(++tries>=3)throw e;Thread.sleep(500*tries);}}}
  for(F f:need)if(!new File(dir,f.n+".part").renameTo(new File(dir,f.n)))throw new IOException("rename");
  ui.on(total,total,0,"");return ver;}
}
