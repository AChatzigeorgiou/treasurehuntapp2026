var scanner = new Instascan.Scanner({ video: document.getElementById('preview') });

Instascan.Camera.getCameras().then(function (cameras) {
    scanner.start(cameras[0]);
});

scanner.addListener('scan', function (content) {
    document.getElementById('feedback').innerHTML = content;
});