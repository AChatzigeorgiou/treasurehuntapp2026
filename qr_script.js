let scanner = new Instascan.Scanner({
    video: document.getElementById("preview")
})

Instascan.Camera.getCameras().then(function (cameras){
    console.log(cameras);

    if (cameras.lenght > 0) {
        scanner.start(cameras[0]);
    }
});