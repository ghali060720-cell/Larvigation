import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, FlatList } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:4000';

export default function App() {
  const [vessels, setVessels] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    fetch(`${SOCKET_URL}/api/vessels`)
      .then(r => r.json())
      .then(data => setVessels(data))
      .catch(err => console.warn(err));

    socketRef.current = io(SOCKET_URL);
    socketRef.current.on('vessel:update', (update) => {
      setVessels(prev => {
        const idx = prev.findIndex(v => v.id === update.id);
        if (idx === -1) return [update, ...prev];
        const copy = [...prev];
        copy[idx] = update;
        return copy;
      });
    });

    return () => socketRef.current && socketRef.current.disconnect();
  }, []);

  const renderShip = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <Text style={styles.title}>{item.name} ({item.imo})</Text>
      <Text>Speed: {item.speed} kn | Heading: {item.heading}°</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 30.0,
          longitude: -15.0,
          latitudeDelta: 40,
          longitudeDelta: 40,
        }}
      >
        {vessels.map(v => (
          <Marker
            key={v.id}
            coordinate={{ latitude: v.position.lat, longitude: v.position.lon }}
            title={v.name}
            description={`Speed ${v.speed} kn`}
          />
        ))}
      </MapView>

      <View style={styles.listContainer}>
        <FlatList
          data={vessels}
          keyExtractor={i => String(i.id)}
          renderItem={renderShip}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  listContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, maxHeight: 240 },
  card: { backgroundColor: 'white', padding: 10, margin: 6, borderRadius: 8 },
  title: { fontWeight: '700' }
});
