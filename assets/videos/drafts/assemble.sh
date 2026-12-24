#!/bin/bash
# usage: assemble.sh <clipdir with s1..s4.mp4> <height> <music> <out>
set -e
D=$1; H=$2; MUS=$3; OUT=$4; S=/private/tmp/claude-501/s/388403784378/scratchpad
W=$(( H*16/9 )); W=$(( W/2*2 ))
XF=0.5; L=4.0
O1=$(echo "$L-$XF" | bc); O2=$(echo "2*($L-$XF)" | bc); O3=$(echo "3*($L-$XF)" | bc)
TOT=$(echo "4*$L-3*$XF" | bc)
FS1=$(( H*85/1000 )); FS2=$(( H*34/1000 )); X=$(( W*7/100 ))
Y1=$(( H*13/100 )); Y2=$(( Y1+FS1+H*45/1000 )); BY=$(( Y1+FS1+H*18/1000 )); BW=$(( FS1*2 )); BH=$(( H/180+1 ))
T1=$(echo "$TOT-3.4" | bc); T2=$(echo "$TOT-2.7" | bc)
ffmpeg -v error -y -i $D/s1.mp4 -i $D/s2.mp4 -i $D/s3.mp4 -i $D/s4.mp4 -ss 11.0 -i "$MUS" -filter_complex "
[0:v]trim=0:$L,setpts=PTS-STARTPTS,scale=$W:$H:flags=lanczos,setsar=1,fps=24,format=yuv420p[v0];
[1:v]trim=0:$L,setpts=PTS-STARTPTS,scale=$W:$H:flags=lanczos,setsar=1,fps=24,format=yuv420p[v1];
[2:v]trim=0:$L,setpts=PTS-STARTPTS,scale=$W:$H:flags=lanczos,setsar=1,fps=24,format=yuv420p[v2];
[3:v]trim=0:$L,setpts=PTS-STARTPTS,scale=$W:$H:flags=lanczos,setsar=1,fps=24,format=yuv420p[v3];
[v0][v1]xfade=transition=fade:duration=$XF:offset=$O1[a1];
[a1][v2]xfade=transition=fadeblack:duration=$XF:offset=$O2[a2];
[a2][v3]xfade=transition=fade:duration=$XF:offset=$O3[a3];
[a3]eq=contrast=1.05:saturation=1.05,colorbalance=rh=0.03:bh=-0.03,
fade=t=in:st=0:d=0.4,
drawtext=fontfile=$S/fb.ttf:text='CWA-KEYS':fontcolor=white:fontsize=$FS1:x=$X:y=$Y1:alpha='if(lt(t,$T1),0,min(1,(t-$T1)/0.6))',
drawbox=x=$X:y=$BY:w=$BW:h=$BH:color=0xFF6A1A@1:t=fill:enable='gte(t,$T1+0.3)',
drawtext=fontfile=$S/fr.ttf:text='Built for builders':fontcolor=0xD8D8D8:fontsize=$FS2:x=$X:y=$Y2:alpha='if(lt(t,$T2),0,min(1,(t-$T2)/0.6))'[v];
[4:a]atrim=0:$TOT,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.3,afade=t=out:st=$(echo "$TOT-0.8" | bc):d=0.8,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]
" -map "[v]" -map "[a]" -t $TOT -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 24 -c:a aac -b:a 192k -movflags +faststart "$OUT"
