const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS
app.use(cors());

// Proxy endpoint for searching movies
app.get('/api/1337x/search', async (req, res) => {
    const { q, category } = req.query;
    if (!q) {
        return res.status(400).json({ error: 'Query parameter "q" is required.' });
    }

    try {
        const url = `https://1337x.to/search/${encodeURIComponent(q)}/1/`;
        const { data } = await axios.get(url);
        const $ = cheerio.load(data);
        const results = [];

        $('tbody tr').each((i, el) => {
            const itemCategory = $(el).find('.coll-1 a').text().toLowerCase();
            
            // Filter by category if provided
            if (!category || itemCategory.includes(category)) {
                results.push({
                    name: $(el).find('.name a').text(),
                    seeds: $(el).find('.seeds').text(),
                    leechers: $(el).find('.leeches').text(),
                    size: $(el).find('.size').text(),
                    url: `https://1337x.to${$(el).find('.name a').attr('href')}`,
                    magnet: $(el).find('a[href^="magnet:"]').attr('href'),
                    category: itemCategory
                });
            }
        });

        res.json({ results });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Proxy endpoint for top-rated movies
app.get('/api/1337x/top-rated', async (req, res) => {
    try {
        const url = 'https://1337x.to/top-100-movies';
        const { data } = await axios.get(url);
        const $ = cheerio.load(data);
        const results = [];

        $('tbody tr').each((i, el) => {
            results.push({
                name: $(el).find('.name a').text(),
                seeds: $(el).find('.seeds').text(),
                leechers: $(el).find('.leeches').text(),
                size: $(el).find('.size').text(),
                url: `https://1337x.to${$(el).find('.name a').attr('href')}`,
                magnet: $(el).find('a[href^="magnet:"]').attr('href'),
                category: 'Hollywood' // Default, adjust as needed
            });
        });

        res.json({ results: results.slice(0, 10) }); // Top 10
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Proxy endpoint for trending movies
app.get('/api/1337x/trending', async (req, res) => {
    try {
        const url = 'https://1337x.to/trending';
        const { data } = await axios.get(url);
        const $ = cheerio.load(data);
        const results = [];

        $('tbody tr').each((i, el) => {
            results.push({
                name: $(el).find('.name a').text(),
                seeds: $(el).find('.seeds').text(),
                leechers: $(el).find('.leeches').text(),
                size: $(el).find('.size').text(),
                url: `https://1337x.to${$(el).find('.name a').attr('href')}`,
                magnet: $(el).find('a[href^="magnet:"]').attr('href'),
                category: $(el).find('.coll-1 a').text() || 'Unknown'
            });
        });

        res.json({ results: results.slice(0, 10) }); // Top 10
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Proxy server running on http://localhost:${PORT}`);
});
