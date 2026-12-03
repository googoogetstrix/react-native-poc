
import LocationPicker from '@/components/LocationPicker.web';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

type PlayerComponent = React.ComponentType;

// export default function HomeScreen() {
//   const [Player, setPlayer] = useState<PlayerComponent | null>(null);

//   useEffect(() => {
//     import('../components/AudioPlayer')
//       .then((module) => {
//         setPlayer(() => module.default);
//       })
//       .catch((error) => {
//         console.error('Failed to load audio player:', error);
//       });
//   }, []);
  // if (!Player) {
  //   return (
  //     <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
  //       <Text>Loading audio player...</Text>
  //     </View>
  //   );
  // }

  // return <Player />;
// }




export default function SetLocationScreen() {
  return (
    <LocationPicker
      onLocationChange={(data) => {
        console.log('Selected location:', data);
      }}
    />
  );
}