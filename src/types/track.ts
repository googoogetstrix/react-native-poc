export interface Track {
  // Music Room's internal ID
  id: string;

  // Streaming provider information
  provider: string;
  providerTrackId: string;
  audioUrl: string;

  // Track metadata
  title: string;
  artist: string;
  album?: string;
  duration: number;

  artworkUrl?: string;
  isExplicit?: boolean;
  releaseDate?: string;
}