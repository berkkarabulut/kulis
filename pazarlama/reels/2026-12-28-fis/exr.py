import bpy,numpy as np
for k in('A1u','Bu'):
  im=bpy.data.images.load(f'/home/claude/is/fis/{k}.exr');im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4)[::-1];np.save(k+'.npy',a[:,:,:3]);print(k,a.shape,a[...,0].max(),a[...,1].max(),a[...,2].max())
