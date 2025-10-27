# 🎵 Unofficial Jango API

[![Deploy to Heroku](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy?template=https://github.com/nishal21/unofficial-jango-api)
[![Deploy to Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/nishal21/unofficial-jango-api)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/nishal21/unofficial-jango-api)
[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nishal21/unofficial-jango-api)

A powerful Node.js API for accessing Jango.com's music streaming data. Get real-time song information, streaming URLs, and station data with Cloudflare bypass.

## ✨ Features

- 🚀 **Fast & Reliable**: Optimized parallel requests for quick song fetching
- 🔒 **Cloudflare Bypass**: Uses cloudscraper to access protected Jango endpoints
- 🎵 **Real-time Data**: Get current songs, streaming URLs, and complete metadata
- 🔍 **Smart Search**: Search stations by name, genre, or artist with intelligent suggestions
- 📱 **App-Ready**: RESTful API perfect for mobile apps and web applications
- 🎨 **Rich Metadata**: Artist, album, song title, album art, and streaming URLs
- ⚡ **High Performance**: Parallel processing for multiple song requests

## 📦 Installation

### Local Development

1. **Clone the repository:**
```bash
git clone https://github.com/nishal21/unofficial-jango-api.git
cd unofficial-jango-api
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the server:**
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

The server will run on `http://localhost:3000` by default.

### Docker Deployment

```bash
docker build -t jango-api .
docker run -p 3000:3000 jango-api
```

## 🚀 API Endpoints

### `GET /health`
Health check endpoint.

**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2025-10-27T..."
}
```

### `GET /stations`
Get all available stations (50+ stations across all genres).

**Response:**
```json
{
  "success": true,
  "stations": [
    {
      "id": 263448187,
      "name": "Today's Top 100"
    }
  ]
}
```

### `GET /stations/:id`
Get information about a specific station.

**Parameters:**
- `id`: Station ID

### `GET /stations/:id/play`
Get the current/next song for a station.

**Response:**
```json
{
  "success": true,
  "song": {
    "album": "Album Name",
    "artist": "Artist Name",
    "album_art": "https://...",
    "station": "Station Name",
    "song": "Song Title",
    "url": "http://stream.jango.com/..."
  }
}
```

### `GET /stations/:id/songs?count=10`
Get multiple songs for a station (parallel processing for speed).

**Parameters:**
- `count`: Number of songs (default: 10, max: 20)

**Response:**
```json
{
  "success": true,
  "station_id": 263448187,
  "songs": [...],
  "requested": 10,
  "returned": 10
}
```

### `GET /search/stations?q=query`
Smart station search with genre/artist suggestions.

**Examples:**
- `/search/stations?q=rock` → Rock stations
- `/search/stations?q=country` → Country stations
- `/search/stations?q=hip hop` → Hip hop stations

### `GET /search?q=query&type=stations`
General search endpoint.

## 💻 Usage Examples

### JavaScript/Node.js

```javascript
// Get all stations
const response = await fetch('https://your-api-url/stations');
const data = await response.json();
console.log(data.stations);

// Get current song for a station
const songResponse = await fetch('https://your-api-url/stations/263448187/play');
const songData = await songResponse.json();
console.log(`${songData.song.artist} - ${songData.song.song}`);

// Get multiple songs quickly
const songsResponse = await fetch('https://your-api-url/stations/263448187/songs?count=5');
const songsData = await songsResponse.json();
songsData.songs.forEach(song => {
  console.log(`${song.artist} - ${song.song}`);
  // Use song.url for streaming
});

// Search for stations
const searchResponse = await fetch('https://your-api-url/search/stations?q=electronic');
const searchData = await searchResponse.json();
console.log('Found stations:', searchData.stations);
```

### Python

```python
import requests

# Get current song
response = requests.get('https://your-api-url/stations/263448187/play')
song = response.json()['song']
print(f"Now playing: {song['artist']} - {song['song']}")

# Get multiple songs
songs_response = requests.get('https://your-api-url/stations/263448187/songs?count=10')
songs = songs_response.json()['songs']
for song in songs:
    print(f"{song['artist']} - {song['song']}")
```

### cURL

```bash
# Get all stations
curl https://your-api-url/stations

# Get current song
curl https://your-api-url/stations/263448187/play

# Search stations
curl "https://your-api-url/search/stations?q=rock"

# Get multiple songs
curl "https://your-api-url/stations/263448187/songs?count=5"
```

## 🎯 Supported Genres

- 🎸 Rock & Alternative
- 🎤 Pop & Top Hits
- 🎺 Jazz & Classical
- 🎵 Hip Hop & Rap
- 🤠 Country
- 🌶️ Latin
- ⚡ Electronic & Dance
- 🎸 Metal & Punk
- 🎺 Blues & Folk
- 🙏 Gospel & Christian
- 🌍 World Music
- 🎄 Seasonal & Holiday

## ⚡ Performance

- **Parallel Processing**: Multiple song requests processed simultaneously
- **Optimized Delays**: Minimal wait times between requests
- **Smart Caching**: Efficient data retrieval
- **Rate Limiting**: Built-in protection against abuse

## 🔧 Configuration

### Environment Variables

```bash
PORT=3000                    # Server port (default: 3000)
NODE_ENV=production         # Environment mode
```

### Package.json Scripts

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"No tests specified\""
  }
}
```

## 📋 Requirements

- Node.js 14+
- npm or yarn
- Internet connection for Jango API access

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is for educational purposes only. Please respect Jango's terms of service and copyright laws.

## ⚠️ Disclaimer

This is an unofficial API and is not affiliated with Jango.com. Use responsibly and in accordance with Jango's terms of service.

## 📞 Support

- 📧 Issues: [GitHub Issues](https://github.com/nishal21/unofficial-jango-api/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/nishal21/unofficial-jango-api/discussions)

---

⭐ **Star this repo if you find it useful!**# unofficial-jango-api
