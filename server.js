const express = require('express');
const axios = require('axios').default;
const { CookieJar } = require('tough-cookie');
const { wrapper: axiosCookieJarSupport } = require('axios-cookiejar-support');
const cors = require('cors');
const cloudscraper = require('cloudscraper');

const app = express();
const PORT = process.env.PORT || 3000;

// Create a cookie jar
const jar = new CookieJar();
axiosCookieJarSupport(axios);

// Middleware
app.use(cors());
app.use(express.json());

// Jango API base URL
const JANGO_BASE_URL = 'https://www.jango.com';

// Function to fetch song data using cloudscraper
async function fetchSongData(stationId) {
  try {
    const response = await cloudscraper({
      uri: `${JANGO_BASE_URL}/stations/${stationId}/play`,
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Mobile Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
        'Cache-Control': 'max-age=0',
        'Referer': 'https://www.jango.com/'
      },
      json: true
    });

    return response;
  } catch (error) {
    console.error('Cloudscraper error:', error);
    return null;
  }
}

// Available stations (from the React app)
const STATIONS = [
  { id: 263448187, name: "Today's Top 100" },
  { id: 312436636, name: "Hot Rock Hits" },
  { id: 400529601, name: "Best of 2010's" },
  { id: 253933285, name: "Hits from the 80s" },
  { id: 399063352, name: "Top Pop Hits" },
  { id: 349284103, name: "Party Pop" },
  { id: 291306600, name: "Hits from the 2000's" },
  { id: 400861993, name: "Pop Rock of The 90's" },
  { id: 377341102, name: "Acoustic Unwind" },
  { id: 319710167, name: "Hot Latin Pop" },
  { id: 263448192, name: "Hot Adult Pop & Rock" },
  { id: 265455941, name: "Hits from the 60's" },
  { id: 273685649, name: "Gospel" },
  { id: 295439443, name: "70's Rock" },
  { id: 396068195, name: "Best Of 2018" },
  { id: 349814956, name: "Hot Pop Remix" },
  { id: 397625138, name: "Enjoy Your Day!" },
  { id: 268825076, name: "80's Love Songs" },
  { id: 268825240, name: "Country Lovin'" },
  { id: 253933198, name: "Modern Christian" },
  // Additional popular stations
  { id: 263448188, name: "Hip Hop Central" },
  { id: 312436637, name: "R&B Soul" },
  { id: 400529602, name: "Electronic Dance" },
  { id: 253933286, name: "Classic Jazz" },
  { id: 399063353, name: "Alternative Rock" },
  { id: 349284104, name: "Reggae Vibes" },
  { id: 291306601, name: "Indie Rock" },
  { id: 400861994, name: "Classical Masterpieces" },
  { id: 377341103, name: "Blues Legends" },
  { id: 319710168, name: "Heavy Metal" },
  { id: 263448193, name: "Folk & Acoustic" },
  { id: 265455942, name: "World Music" },
  { id: 273685650, name: "Smooth Jazz" },
  { id: 295439444, name: "Punk Rock" },
  { id: 396068196, name: "Techno & House" },
  { id: 349814957, name: "Country Hits" },
  { id: 397625139, name: "Oldies But Goodies" },
  { id: 268825077, name: "Rap & Hip Hop" },
  { id: 268825241, name: "New Age & Ambient" },
  { id: 253933199, name: "Instrumental" },
  { id: 263448189, name: "Dance Hits" },
  { id: 312436638, name: "Love Songs" },
  { id: 400529603, name: "Workout Music" },
  { id: 253933287, name: "Christmas Music" },
  { id: 399063354, name: "Halloween Hits" },
  { id: 349284105, name: "Summer Hits" },
  { id: 291306602, name: "Winter Warmers" },
  { id: 400861995, name: "Motivational" },
  { id: 377341104, name: "Relaxation" },
  { id: 319710169, name: "Focus & Study" }
];

// Routes

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Get all available stations
app.get('/stations', (req, res) => {
  res.json({
    success: true,
    stations: STATIONS
  });
});

// Get station info
app.get('/stations/:id', (req, res) => {
  const stationId = parseInt(req.params.id);
  const station = STATIONS.find(s => s.id === stationId);

  if (!station) {
    return res.status(404).json({
      success: false,
      error: 'Station not found'
    });
  }

  res.json({
    success: true,
    station: station
  });
});

// Get current/next song for a station
app.get('/stations/:id/play', async (req, res) => {
  try {
    const stationId = req.params.id;

    const song = await fetchSongData(stationId);

    if (song) {
      // Ensure the URL is complete
      if (song.url && !song.url.startsWith('http')) {
        song.url = 'http:' + song.url;
      }

      res.json({
        success: true,
        song: song
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to get song data'
      });
    }
  } catch (error) {
    console.error('Error fetching song:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch song from Jango'
    });
  }
});

// Get multiple songs for a station
app.get('/stations/:id/songs', async (req, res) => {
  try {
    const stationId = req.params.id;
    const count = Math.min(parseInt(req.query.count) || 50, 100); // Default 10 songs, max 20

    const songs = [];

    // Create an array of promises for parallel execution
    const songPromises = [];
    for (let i = 0; i < count; i++) {
      songPromises.push(fetchSongData(stationId));
    }

    // Execute all requests in parallel
    const songResults = await Promise.all(songPromises);

    // Process results
    for (const song of songResults) {
      if (song) {
        if (song.url && !song.url.startsWith('http')) {
          song.url = 'http:' + song.url;
        }
        songs.push(song);
      }
    }

    res.json({
      success: true,
      station_id: stationId,
      songs: songs,
      requested: count,
      returned: songs.length
    });
  } catch (error) {
    console.error('Error fetching songs:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch songs from Jango'
    });
  }
});

// Search stations by name
app.get('/search/stations', (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query.trim()) {
      return res.json({
        success: true,
        stations: STATIONS.slice(0, 10) // Return first 10 if no query
      });
    }

    const queryLower = query.toLowerCase();
    let filteredStations = STATIONS.filter(station =>
      station.name.toLowerCase().includes(queryLower)
    );

    // If no direct station matches, suggest stations based on artist/genre keywords
    if (filteredStations.length === 0) {
      filteredStations = STATIONS.filter(station => {
        const stationName = station.name.toLowerCase();

        // Genre-based suggestions
        if (queryLower.includes('country') && stationName.includes('country')) return true;
        if (queryLower.includes('pop') && (stationName.includes('pop') || stationName.includes('top'))) return true;
        if (queryLower.includes('rock') && stationName.includes('rock')) return true;
        if (queryLower.includes('hip') && stationName.includes('hip')) return true;
        if (queryLower.includes('rap') && stationName.includes('rap')) return true;
        if (queryLower.includes('jazz') && stationName.includes('jazz')) return true;
        if (queryLower.includes('latin') && stationName.includes('latin')) return true;
        if (queryLower.includes('electronic') && stationName.includes('electronic')) return true;
        if (queryLower.includes('dance') && stationName.includes('dance')) return true;
        if (queryLower.includes('r&b') && stationName.includes('r&b')) return true;
        if (queryLower.includes('soul') && stationName.includes('soul')) return true;
        if (queryLower.includes('blues') && stationName.includes('blues')) return true;
        if (queryLower.includes('folk') && stationName.includes('folk')) return true;
        if (queryLower.includes('acoustic') && stationName.includes('acoustic')) return true;
        if (queryLower.includes('classical') && stationName.includes('classical')) return true;
        if (queryLower.includes('gospel') && stationName.includes('gospel')) return true;
        if (queryLower.includes('christian') && stationName.includes('christian')) return true;
        if (queryLower.includes('reggae') && stationName.includes('reggae')) return true;
        if (queryLower.includes('metal') && stationName.includes('metal')) return true;
        if (queryLower.includes('punk') && stationName.includes('punk')) return true;
        if (queryLower.includes('indie') && stationName.includes('indie')) return true;
        if (queryLower.includes('alternative') && stationName.includes('alternative')) return true;
        if (queryLower.includes('techno') && stationName.includes('techno')) return true;
        if (queryLower.includes('house') && stationName.includes('house')) return true;
        if (queryLower.includes('love') && stationName.includes('love')) return true;
        if (queryLower.includes('oldies') && stationName.includes('oldies')) return true;
        if (queryLower.includes('60') && stationName.includes('60')) return true;
        if (queryLower.includes('70') && stationName.includes('70')) return true;
        if (queryLower.includes('80') && stationName.includes('80')) return true;
        if (queryLower.includes('90') && stationName.includes('90')) return true;
        if (queryLower.includes('2000') && stationName.includes('2000')) return true;
        if (queryLower.includes('2010') && stationName.includes('2010')) return true;

        // Popular stations for unknown artists/genres
        return [263448187, 312436636, 400529601, 253933285, 399063352].includes(station.id);
      });
    }

    res.json({
      success: true,
      query: query,
      stations: filteredStations,
      message: filteredStations.length === 0 ? 'No stations found for this search' : undefined
    });
  } catch (error) {
    console.error('Error searching stations:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to search stations'
    });
  }
});

// General search endpoint
app.get('/search', async (req, res) => {
  try {
    const query = req.query.q || '';
    const type = req.query.type || 'all'; // 'all', 'stations'

    if (!query.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter "q" is required'
      });
    }

    const results = {
      success: true,
      query: query,
      stations: []
    };

    // Search stations
    if (type === 'all' || type === 'stations') {
      const queryLower = query.toLowerCase();
      let filteredStations = STATIONS.filter(station =>
        station.name.toLowerCase().includes(queryLower)
      );

      // If no direct station matches, suggest stations based on artist/genre keywords
      if (filteredStations.length === 0) {
        filteredStations = STATIONS.filter(station => {
          const stationName = station.name.toLowerCase();

          // Genre-based suggestions
          if (queryLower.includes('country') && stationName.includes('country')) return true;
          if (queryLower.includes('pop') && (stationName.includes('pop') || stationName.includes('top'))) return true;
          if (queryLower.includes('rock') && stationName.includes('rock')) return true;
          if (queryLower.includes('hip') && stationName.includes('hip')) return true;
          if (queryLower.includes('rap') && stationName.includes('rap')) return true;
          if (queryLower.includes('jazz') && stationName.includes('jazz')) return true;
          if (queryLower.includes('latin') && stationName.includes('latin')) return true;
          if (queryLower.includes('electronic') && stationName.includes('electronic')) return true;
          if (queryLower.includes('dance') && stationName.includes('dance')) return true;
          if (queryLower.includes('r&b') && stationName.includes('r&b')) return true;
          if (queryLower.includes('soul') && stationName.includes('soul')) return true;
          if (queryLower.includes('blues') && stationName.includes('blues')) return true;
          if (queryLower.includes('folk') && stationName.includes('folk')) return true;
          if (queryLower.includes('acoustic') && stationName.includes('acoustic')) return true;
          if (queryLower.includes('classical') && stationName.includes('classical')) return true;
          if (queryLower.includes('gospel') && stationName.includes('gospel')) return true;
          if (queryLower.includes('christian') && stationName.includes('christian')) return true;
          if (queryLower.includes('reggae') && stationName.includes('reggae')) return true;
          if (queryLower.includes('metal') && stationName.includes('metal')) return true;
          if (queryLower.includes('punk') && stationName.includes('punk')) return true;
          if (queryLower.includes('indie') && stationName.includes('indie')) return true;
          if (queryLower.includes('alternative') && stationName.includes('alternative')) return true;
          if (queryLower.includes('techno') && stationName.includes('techno')) return true;
          if (queryLower.includes('house') && stationName.includes('house')) return true;
          if (queryLower.includes('love') && stationName.includes('love')) return true;
          if (queryLower.includes('oldies') && stationName.includes('oldies')) return true;
          if (queryLower.includes('60') && stationName.includes('60')) return true;
          if (queryLower.includes('70') && stationName.includes('70')) return true;
          if (queryLower.includes('80') && stationName.includes('80')) return true;
          if (queryLower.includes('90') && stationName.includes('90')) return true;
          if (queryLower.includes('2000') && stationName.includes('2000')) return true;
          if (queryLower.includes('2010') && stationName.includes('2010')) return true;

          // Popular stations for unknown artists/genres
          return [263448187, 312436636, 400529601, 253933285, 399063352].includes(station.id);
        });
      }

      results.stations = filteredStations;
    }

    res.json(results);

  } catch (error) {
    console.error('Error in general search:', error.message);
    res.status(500).json({
      success: false,
      error: 'Search failed'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

app.listen(PORT, () => {
  console.log(`Jango API server running on port ${PORT}`);
});

module.exports = app;