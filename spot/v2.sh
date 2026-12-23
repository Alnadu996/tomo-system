set -e
>egylist
scene(){
ffmpeg -loglevel error -y -i ../generated_images/exec-b17* -vf "crop=534:714:$1:$2,scale=3240:4332:flags=lanczos,pad=3240:5760:0:570:color=0x014934,zoompan=z='$4':x='(iw-iw/zoom)/2':y='0':d=$3:fps=25:s=1080x1920,setsar=1,format=yuv420p" -frames:v "$3" -c:v libx264 -threads 5 -crf 15 -preset ultrafast e$5.mp4
echo file e$5.mp4 >> egylist
}
scene 4 4 62 '1.02+0.0016*on' 1
scene 548 4 53 '1.12-0.002*on' 2
scene 4 730 62 '1.01+0.002*on' 3
echo file clip4.mp4 >> egylist
ffmpeg -loglevel error -y -i clip4.mp4 -vf "tpad=stop_mode=clone:stop_duration=0.32" -c:v libx264 -threads 4 -preset ultrafast -crf 15 e4.mp4
sed "s@frames/@eframes/@g;s@base.mp4@egypt.mp4@;s@Tomo-Badr-20@Tomo-Egypt-20@g;s@Tomo-Test-5@Tomo-Egypt-5@g" export | bash -e
echo file clip5.mp4 >> egylist
ffmpeg -loglevel error -y -i clip6.mp4 -frames:v 81 -an -c copy e6.mp4

scene 548 730 90 '1.008+0.0007*on' 7
echo file e6.mp4 >> egylist
ffmpeg -loglevel error -y -f concat -safe 0 -i egylist -c copy egypt.mp4
sed "s@frames/@eframes/@g;s@base.mp4@egypt.mp4@;s@Tomo-Badr-20@Tomo-Egypt-20@g;s@Tomo-Test-5@Tomo-Egypt-5@g" export | bash -e
