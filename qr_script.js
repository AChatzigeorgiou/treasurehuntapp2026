let scanner = new Instascan.Scanner({
    video: document.getElementById("preview")
});

scanner.addListener('scan', function (content) {
    console.log("QR Code Scanned:");
    console.log(content);
    document.getElementById("feedback").textContent = "QR Code detected: " + content;
});

Instascan.Camera.getCameras().then(function (cameras) {
    console.log(cameras);
    if (cameras.length > 0) {
        scanner.start(cameras[cameras.length - 1]);
    } else {
        alert("No camera found.");
    }
}).catch(function (error) {
    console.error(error);

});
