// ===============================
// CanSat Ground Control Station
// ===============================

// Telemetry Values

let battery = 100;
let altitude = 0;
let temperature = 25;
let pressure = 1013;
let packet = 0;

let timer = 0;

let running = false;
let missionPhase = "READY";
let verticalSpeed = 0;
let missionStarted = false;

let telemetryInterval;


// ===============================
// HTML Elements
// ===============================
const phaseText = document.getElementById("phaseText");
const nextEvent = document.getElementById("nextEvent");
const missionProgress = document.getElementById("missionProgress");

const eventLaunch = document.getElementById("eventLaunch");
const eventAscent = document.getElementById("eventAscent");
const eventSeparation = document.getElementById("eventSeparation");
const eventDescent = document.getElementById("eventDescent");
const eventLanding = document.getElementById("eventLanding");

const commandStatus = document.getElementById("commandStatus");

const batteryText = document.getElementById("battery");
const altitudeText = document.getElementById("altitude");
const temperatureText = document.getElementById("temperature");
const pressureText = document.getElementById("pressure");
const gpsText = document.getElementById("gps");
const packetText = document.getElementById("packet");

const timerText = document.getElementById("timer");

const missionState = document.getElementById("missionState");

const missionLog = document.getElementById("missionLog");
const batteryBar = document.getElementById("batteryBar");

const tempStatus = document.getElementById("tempStatus");

// Buttons

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
// error block
const errorCode = document.getElementById("errorCode");
const errorMessage = document.getElementById("errorMessage");
// ===============================
// MAP
// ===============================

const map = L.map('map').setView([26.8467,80.9462],13);

L.tileLayer(

'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

{

maxZoom:19,

attribution:'© OpenStreetMap'

}

).addTo(map);

const marker=L.marker([26.8467,80.9462]).addTo(map);


// ===============================
// START
// ===============================

startBtn.onclick = function () {

    if (running) return;

    running = true;

   missionState.innerHTML = "🚀 ASCENT";

    log("Mission Started");

    telemetryInterval = setInterval(updateTelemetry,1000);

};



// ===============================
// STOP
// ===============================

stopBtn.onclick = function(){

    running = false;

    clearInterval(telemetryInterval);

    missionState.innerHTML="🔴 STOPPED";

    log("Mission Stopped");

};

// ======================================
// TELEMETRY CHART
// ======================================
function createChart(id, label, color){

    return new Chart(document.getElementById(id),{

        type:"line",

        data:{
            labels:[],
            datasets:[{
                label:label,
                data:[],
                borderColor:color,
                borderWidth:3,
                pointRadius:0,
                tension:0.3,
                fill:false
            }]
        },

        options:{
            responsive:true,
            animation:false,

            plugins:{
                legend:{
                     display:false
                }
            },

            scales:{
                x:{
                    ticks:{
                        color:"white"
                    }
                },

                y:{
                    beginAtZero:false,
                    ticks:{
                        color:"white"
                    }
                }
            }

        }

    });

}
const altitudeChart = createChart("altitudeChart","Altitude","#38bdf8");

const batteryChart = createChart("batteryChart","Battery","#22c55e");

const temperatureChart = createChart("temperatureChart","Temperature","#f97316");

const pressureChart = createChart("pressureChart","Pressure","#a855f7");
   // ===============================
// Mission Simulation
// ===============================
function simulateMission(){

    switch(missionPhase){

        case "READY":

            missionPhase="ASCENT";

            phaseText.innerHTML="🚀 ASCENT";
            nextEvent.innerHTML="Payload Separation";
            commandStatus.innerHTML="START";

            missionProgress.style.width="20%";

            eventLaunch.innerHTML="✅ Launch";
            eventAscent.innerHTML="⏳ Ascent";

            missionState.innerHTML="🚀 ASCENT";

            verticalSpeed=8;

            log("Rocket Launched");

        break;



        case "ASCENT":

            altitude+=verticalSpeed;

            pressure-=0.15;

            verticalSpeed+=0.15;

            missionProgress.style.width="45%";

            if(altitude>=500){

                missionPhase="APOGEE";

            }

        break;



        case "APOGEE":

            phaseText.innerHTML="🎯 APOGEE";

            nextEvent.innerHTML="Parachute Deployment";

            missionProgress.style.width="60%";

            eventAscent.innerHTML="✅ Ascent";
            eventSeparation.innerHTML="⏳ Separation";

            commandStatus.innerHTML="SEPARATE";

            missionState.innerHTML="🎯 APOGEE";

            log("Maximum Altitude Reached");

            missionPhase="DESCENT";

            verticalSpeed=0;

        break;



        case "DESCENT":

            altitude-=3;

            pressure+=0.08;

            missionProgress.style.width="85%";

            phaseText.innerHTML="🪂 DESCENT";

            nextEvent.innerHTML="Landing";

            commandStatus.innerHTML="PARACHUTE";

            eventSeparation.innerHTML="✅ Separation";
            eventDescent.innerHTML="⏳ Descent";

            missionState.innerHTML="🪂 DESCENT";

            if(altitude<=0){

                altitude=0;

                missionPhase="LANDED";

            }

        break;



        case "LANDED":

            missionProgress.style.width="100%";

            phaseText.innerHTML="🏁 LANDED";

            nextEvent.innerHTML="Mission Complete";

            commandStatus.innerHTML="COMPLETE";

            eventDescent.innerHTML="✅ Descent";
            eventLanding.innerHTML="✅ Landing";

            missionState.innerHTML="🏁 LANDED";

            running=false;

            clearInterval(telemetryInterval);

            log("Mission Completed Successfully");

        break;

    }

}

function checkErrors(){

    let code = "0000";
    let message = "All Systems Normal";

    if(battery < 20){

        code = "1000";
        message = "Low Battery";

    }

    if(temperature > 35){

        code = "0100";
        message = "High Temperature";

    }

    if(pressure < 1005){

        code = "0010";
        message = "Low Pressure";

    }

    if(!running){

        code = "0001";
        message = "Mission Stopped";

    }

    errorCode.innerHTML = code;
    errorMessage.innerHTML = message;

}

// ===============================
// TELEMETRY UPDATE
// ===============================

function updateTelemetry(){

    timer++;
    packet++;
    simulateMission();

    if(packet > 9999){

    packet = 0;

   }
  if(missionPhase==="ASCENT"){

    battery=Math.max(0,battery-0.35);

}
else if(missionPhase==="DESCENT"){

    battery=Math.max(0,battery-0.15);

}
   
    
 if (missionPhase === "ASCENT") {

    temperature -= 0.05;

}
else if (missionPhase === "DESCENT") {

    temperature += 0.05;

}

temperature += (Math.random() - 0.5) * 0.1;

    pressure += (Math.random() - 0.5) * 0.2;



    batteryText.innerHTML=battery.toFixed(1)+" %";
    batteryBar.style.width = battery + "%";

if(battery > 60){

batteryBar.style.background="#22c55e";

}
else if(battery > 30){

batteryBar.style.background="#eab308";

}
else{

batteryBar.style.background="#ef4444";

}
if (battery <= 0) {

    missionState.innerHTML = "🔴 BATTERY EMPTY";

    clearInterval(telemetryInterval);

    running = false;

    log("Mission Ended - Battery Empty");

}

    altitudeText.innerHTML=altitude.toFixed(1)+" m";

    temperatureText.innerHTML=temperature.toFixed(1)+" °C";
     if(temperature<30){

tempStatus.innerHTML="🟢 Normal";

}

else if(temperature<35){

tempStatus.innerHTML="🟡 Warm";

}

else{

tempStatus.innerHTML="🔴 High";

}

    pressureText.innerHTML=pressure.toFixed(1)+" hPa";



    packetText.innerHTML=packet;

    // Generate GPS coordinates

const latitude = 26.8467 + (Math.random() - 0.5) / 1000;

const longitude = 80.9462 + (Math.random() - 0.5) / 1000;

// Show coordinates on dashboard

gpsText.innerHTML =
latitude.toFixed(6) + " , " + longitude.toFixed(6);

// Move marker on map

marker.setLatLng([latitude, longitude]);

// Keep map centered on marker

map.panTo([latitude, longitude]);



    updateTimer();
updateChart(altitudeChart, altitude);

updateChart(batteryChart, battery);

updateChart(temperatureChart, temperature);

updateChart(pressureChart, pressure);
checkErrors();


}



// ===============================
// TIMER
// ===============================

function updateTimer(){

    let hrs=Math.floor(timer/3600);

    let min=Math.floor((timer%3600)/60);

    let sec=timer%60;



    timerText.innerHTML=

    String(hrs).padStart(2,'0')

    +

    ":"

    +

    String(min).padStart(2,'0')

    +

    ":"

    +

    String(sec).padStart(2,'0');

}



// ===============================
// LOG
// ===============================

function log(message){

missionLog.value+=

"\n"+

new Date().toLocaleTimeString()

+

" : "

+

message;

missionLog.scrollTop=missionLog.scrollHeight;

}

function updateChart(chart,value){

    chart.data.labels.push(packet);

    chart.data.datasets[0].data.push(value);

    if(chart.data.labels.length>20){

        chart.data.labels.shift();

        chart.data.datasets[0].data.shift();

    }

    chart.update();

}