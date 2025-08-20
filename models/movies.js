const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    vote_average: Number,
    vote_count: Number,
    status: String,
    release_date: Date,
    revenue: Number,
    runtime: Number,
    adult: Boolean,
    backdrop_path: String,
    budget: Number,
    homepage: String,
    imdb_id: String,
    original_language: String,
    original_title: String,
    overview: String,
    popularity: Number,
    poster_path: String,
    tagline: String,

    // Assuming you're storing these as strings, split by commas. But better: store as arrays!
    genres: [String],
    production_companies: [String],
    production_countries: [String],
    spoken_languages: [String],
    keywords: [String]
});

// 🔥 Add text index
MovieSchema.index(
    { title: 'text', overview: 'text', keywords: 'text' },
    { weights: { title: 10, overview: 4, keywords: 2 }, name: 'movies_text_idx' }
  )
  
  // 🔥 Optional for year filtering
  MovieSchema.index({ release_date: 1 })

module.exports = mongoose.model('Movie', MovieSchema);
