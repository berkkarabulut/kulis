# klipleri 30 kare/sn akıcı jpg karelerine çevirir
set -e
k(){ rm -rf f/$1; mkdir -p f/$1; ffmpeg -v error -y ${3:+-ss $3} ${4:+-t $4} -i $2 -an -vf "${5:-null},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1080:-2:flags=lanczos" -q:v 2 f/$1/%05d.jpg; echo $1 $(ls f/$1 | wc -l); }
"$@"
