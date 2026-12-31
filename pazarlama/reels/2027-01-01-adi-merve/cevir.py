import bpy,numpy as np,glob,sys
for f in glob.glob('/home/claude/is/merve/*.exr'):
  im=bpy.data.images.load(f);im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);np.save(f[:-4]+'.npy',a.reshape(h,w,4)[::-1][:,:,[2,1,0,3]].astype(np.float16))
