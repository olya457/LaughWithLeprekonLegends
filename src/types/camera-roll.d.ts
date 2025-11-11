declare module '@react-native-camera-roll/camera-roll' {
  export const CameraRoll: {
    save: (uri: string, options?: { type?: 'photo' | 'video'; album?: string }) => Promise<string>;
  };
  export default CameraRoll;
}
