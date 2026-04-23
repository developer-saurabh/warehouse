import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";

const app = initializeApp({
  databaseURL:"https://gsmgps-11d8f-default-rtdb.firebaseio.com"
});

const db = getDatabase(app);

let currentPos = null;

// ⚡ LOAD GPS
// window.loadLive = async () => {

//   lightning();

//   const snap = await get(ref(db,"gps/history"));
//   const data = snap.val();

//   const keys = Object.keys(data);
//   const latest = data[keys[keys.length - 1]];

//   const lat = parseFloat(latest.lat);
//   const lng = parseFloat(latest.lng);

//   currentPos = [lat, lng];

//   const name = await reverseGeocode(currentPos);
//   document.getElementById("fromLocation").innerHTML = name;
// };

// ⚡ LOAD GPS
window.loadLive = async () => {

  lightning();

  // ❌ DISABLED FIREBASE FETCH
  /*
  const snap = await get(ref(db,"gps/history"));
  const data = snap.val();

  const keys = Object.keys(data);
  const latest = data[keys[keys.length - 1]];

  const lat = parseFloat(latest.lat);
  const lng = parseFloat(latest.lng);

  currentPos = [lat, lng];
  */

  // ✅ HARDCODED LOCATION
  currentPos = [
    19.9496,  // latitude
    79.2952   // longitude
  ];

  // ✅ SHOW NAME DIRECTLY (no API needed)
  document.getElementById("fromLocation").innerHTML =
    "📍 Rajiv Gandhi College of Engineering, Research and Technology, Chandrapur";
};

// 🌍 GEOCODE
async function geocode(place){
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${place}`);
  const data = await res.json();
  if(data.length === 0) return null;
  return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}

// 🔁 REVERSE
async function reverseGeocode(pos){
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos[0]}&lon=${pos[1]}`
  );
  const data = await res.json();
  return data.display_name;
}

// 🚀 CALCULATE
window.calculate = async () => {

  if(!currentPos){
    alert("Load GPS first");
    return;
  }

  const inputs = [w1.value,w2.value,w3.value,w4.value,w5.value];

  // ❌ mandatory check
  if(inputs.some(v => v.trim() === "")){
    alert("All 5 warehouse fields are required!");
    return;
  }

  pulse();

  let output = "";

  for(let place of inputs){

    const coord = await geocode(place);

    if(!coord){
      output += `❌ ${place}<br>`;
      continue;
    }

    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${currentPos[1]},${currentPos[0]};${coord[1]},${coord[0]}`
    );

    const data = await res.json();
    const dist = (data.routes[0].distance/1000).toFixed(2);

    output += `📦 ${place} → ${dist} km<br>`;
  }

  document.getElementById("result").innerHTML = output;
};

// ⚡ LIGHTNING EFFECT
function lightning(){
  document.body.style.background = "white";
  setTimeout(()=> document.body.style.background="black",100);
}

// 💥 PULSE
function pulse(){
  document.querySelectorAll(".card").forEach(c=>{
    c.style.boxShadow="0 0 30px cyan";
    setTimeout(()=> c.style.boxShadow="0 0 10px cyan",400);
  });
}

window.predictShortest = async () => {

  const inputs = [w1.value,w2.value,w3.value,w4.value,w5.value];

  if(inputs.some(v => v.trim() === "")){
    alert("Fill all 5 warehouses first!");
    return;
  }

  let best = null;
  let bestDist = Infinity;

  for(let place of inputs){

    const coord = await geocode(place);
    if(!coord) continue;

    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${currentPos[1]},${currentPos[0]};${coord[1]},${coord[0]}`
    );

    const data = await res.json();
    const dist = data.routes[0].distance/1000;

    if(dist < bestDist){
      bestDist = dist;
      best = place;
    }
  }

  document.getElementById("result").innerHTML = 
    `🧠 Best Warehouse: <b>${best}</b><br>📏 Distance: ${bestDist.toFixed(2)} km`;
};

async function suggest(inputId, boxId){
  const query = document.getElementById(inputId).value;

  if(query.length < 3){
    document.getElementById(boxId).innerHTML = "";
    return;
  }

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${query}`
  );

  const data = await res.json();

  let html = "";

  data.slice(0,5).forEach(place => {
    html += `<div onclick="selectPlace('${inputId}','${boxId}','${place.display_name}')">
              ${place.display_name}
            </div>`;
  });

  document.getElementById(boxId).innerHTML = html;
}

window.selectPlace = (inputId, boxId, name) => {
  document.getElementById(inputId).value = name;
  document.getElementById(boxId).innerHTML = "";
};