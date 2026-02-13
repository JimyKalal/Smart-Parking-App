
export const getMapHtml = (initialLat: number, initialLng: number) => `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
    <style>
        body { margin: 0; padding: 0; }
        #map { width: 100%; height: 100vh; }
        .custom-popup .leaflet-popup-content-wrapper {
            border-radius: 8px;
            padding: 5px;
        }
    </style>
</head>
<body>
    <div id="map"></div>
    <script>
        const map = L.map('map').setView([${initialLat}, ${initialLng}], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Custom Icons
        const greenIcon = new L.Icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });

        const redIcon = new L.Icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });

        let markers = [];

        let isInitialLoad = true;

        // Function to update markers
        function updateMarkers(parkingZones) {
            // Clear existing markers
            markers.forEach(marker => map.removeLayer(marker));
            markers = [];

            parkingZones.forEach(zone => {
                const isFull = (zone.available_spots !== undefined) 
                    ? zone.available_spots === 0 
                    : zone.current_occupied >= zone.max_capacity;
                
                const icon = isFull ? redIcon : greenIcon;
                const lat = parseFloat(zone.latitude || zone.lat);
                const lng = parseFloat(zone.longitude || zone.lng);
                
                const marker = L.marker([lat, lng], { icon: icon })
                    .addTo(map);
                
                marker.on('click', () => {
                   window.ReactNativeWebView.postMessage(JSON.stringify({
                       type: 'MARKER_CLICK',
                       payload: zone
                   }));
                });

                markers.push(marker);
            });
        }

        // Send map movement events back to React Native
        map.on('moveend', () => {
            const center = map.getCenter();
            window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'REGION_CHANGE',
                payload: {
                    lat: center.lat,
                    lng: center.lng
                }
            }));
        });

        // Listen for messages from React Native
        document.addEventListener("message", function(event) {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'UPDATE_PARKING') {
                    updateMarkers(data.payload);
                } else if (data.type === 'UPDATE_CENTER') {
                    map.setView([data.payload.lat, data.payload.lng], 15);
                }
            } catch (e) {
                console.error("Error parsing message", e);
            }
        });
        
        window.addEventListener("message", function(event) {
             try {
                const data = JSON.parse(event.data);
                if (data.type === 'UPDATE_PARKING') {
                    updateMarkers(data.payload);
                } else if (data.type === 'UPDATE_CENTER') {
                    map.setView([data.payload.lat, data.payload.lng], 15);
                }
            } catch (e) {
                console.error("Error parsing message", e);
            }
        });

    </script>
</body>
</html>
`;
