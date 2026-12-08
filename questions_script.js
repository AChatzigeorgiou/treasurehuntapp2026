const playerName =
    localStorage.getItem("playerName");

const treasureHuntId =
    localStorage.getItem("treasureHuntId");

console.log(playerName);
console.log(treasureHuntId);


document.cookie



function getGeolocation() {
    if (navigator.geolocation) {

        navigator.geolocation.getCurrentPosition(showPosition);

    } else {

        alert("Geolocation is not supported by your browser.");

    }

}

function showPosition(position) {

    console.log("Latitude: " + position.coords.latitude + ", Longitude: " +
        position.coords.longitude);
}


getGeolocation();                    // run once immediately
setInterval(getGeolocation, 10000);