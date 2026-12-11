var opts = {
    continuous: true,
    video: document.getElementById('preview'),
    mirror: true,
    captureImage: false,
    backgroundScan: true,
    refractoryPeriod: 5000,
    scanPeriod: 1
};

var scanner = new Instascan.Scanner(opts);

Instascan.Camera.getCameras().then(function (cameras) {
    if (cameras.length > 0) {
        scanner.start(cameras[0]);
    } else {
        console.error('No cameras found.');
        alert("No cameras found.");
    }
}).catch(function (e) {
    console.error(e);
});

scanner.addListener('scan', function (content) {
    console.log(content);
    document.getElementById("feedback").innerHTML = content;
});