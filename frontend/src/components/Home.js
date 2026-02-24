import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

function Home() {
  const navigate = useNavigate();
  const intervalRef = useRef(null);

  const [selectedCity, setSelectedCity] = useState("Hyderabad");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [movies, setMovies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [events, setEvents] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const cities = ["Hyderabad", "Bangalore", "Chennai"];
  const languages = ["Telugu", "Hindi", "English", "Tamil", "Kannada"];

  // ================= BANNER =================
 const bannerImages = [
    "https://static.10tv.in/wp-content/uploads/2026/02/sampradayini-suppini-suddapoosani-movie-release-on-theaters.jpg",
    "https://assets-in.bmscdn.com/discovery-catalog/events/et00484482-rkffnxwhau-landscape.jpg",
    "https://www.deccanchronicle.com/h-upload/2026/02/13/2009760-funky-et00424011-1762494325.webp",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgcYLVJOkl60xDyw2ksPsghyAbpk9xo6aFJFKsD1x3VytHCHXZQfL9a9xk0UEC_6-CYkDuzMxOoqq0wuLvO-_V7YeLb56YddMRPb8-ul4iI66qDkpUltRt-FUcJO7lwPqHIo_Lw4qXv1Eq6LRDdJrY7zuckq6X4-yoHCHQ3jRBFGJuNVIdinlWOU01IyFQX/s2000/JanaNayagan002.jpg",
    "https://cdn.123telugu.com/content/wp-content/uploads/2025/02/sabdham-feat-eng.gif",
    "https://content.tupaki.com/en/feeds/2025/10/22/988083-pradeep.webp",
  ];

  const startAutoSlide = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrentIndex(prev =>
        prev === bannerImages.length - 1 ? 0 : prev + 1
      );
    }, 6000);
  };

  useEffect(() => {
    startAutoSlide();
    return () => clearInterval(intervalRef.current);
  }, []);

  const nextSlide = () => {
    setCurrentIndex(prev =>
      prev === bannerImages.length - 1 ? 0 : prev + 1
    );
    startAutoSlide();
  };

  const prevSlide = () => {
    setCurrentIndex(prev =>
      prev === 0 ? bannerImages.length - 1 : prev - 1
    );
    startAutoSlide();
  };

  // ================= FETCH =================
    useEffect(() => {
    fetch("http://localhost:8090/api/movies")
      .then(res => res.json())
      .then(data => setMovies(data))   // ✅ Removed slice(0, 6)
      .catch(() => setMovies([]));
  }, []);

  useEffect(() => {
    fetch("http://localhost:8090/api/recommendations")
      .then(res => res.json())
      .then(data => setRecommendations(data.slice(0, 6)))
      .catch(() => setRecommendations([]));
  }, []);

  useEffect(() => {
    fetch("http://localhost:8090/api/events")
      .then(res => res.json())
      .then(data => setEvents(data.slice(0, 6)))
      .catch(() => setEvents([]));
  }, []);

  const getImage = (item) => {
    const img =
      item?.posterUrl ||
      item?.imageUrl ||
      item?.image ||
      "";

    if (!img) return "https://via.placeholder.com/300x450?text=MovieMatrix";
    if (img.startsWith("http")) return img;
    return `http://localhost:8090/${img}`;
  };

  const handleSearch = useCallback(() => {
    const params = new URLSearchParams();
    params.set("city", selectedCity);
    if (selectedLanguage) params.set("language", selectedLanguage);
    navigate(`/movies?${params.toString()}`);
  }, [selectedCity, selectedLanguage, navigate]);

  // ================= FALLBACK DATA =================

  const fallbackRecommendations = [
    {
      title: "Salaar",
      image: "https://i.pinimg.com/736x/0b/50/84/0b5084792deea3b967c768f3cbf3c794.jpg"
    },
    {
      title: "RRR",
      image: "https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg"
    },
    {
      title: "Leo",
      image: "https://m.media-amazon.com/images/I/71c2cxxNQIL._AC_UF894,1000_QL80_.jpg"
    },
    {
      title: "Pushpa 2",
      image: "https://m.economictimes.com/thumb/msid-114307476,width-640,height-480,resizemode-7/pushpa-2.jpg"
    },
    {
      title: "Jawan",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSn2dknUcT0p1D1_5nCAPb59bxVaSZMNiqVGQ&s"
    },
    {
      title: "KGF 2",
      image: "https://upload.wikimedia.org/wikipedia/en/d/d0/K.G.F_Chapter_2.jpg"
    }
  ];

  const fallbackEvents = [
    {
      title: "Sapta Sagaradaache Ello",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCYASygFFgWzON3Jxw4oOVC85_ERP8QdctgQ&s"
    },
    {
      title: "Dunki",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9896r-cMV5jqeW3yH1sBT2P354KpPr7Q05w&s"
    },
    {
      title: "Pushpa 2",
      image: "https://m.economictimes.com/thumb/msid-114307476,width-640,height-480,resizemode-7/pushpa-2.jpg"
    },
    {
      title: "RRR",
      image: "https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg"
    },
    {
      title: "Kantaara",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-CHQ5H4Z-pClf4gTkoIV-4TVq6rEfzCl0hw&s"
    },
    {
      title: "KGF 2",
      image: "https://upload.wikimedia.org/wikipedia/en/d/d0/K.G.F_Chapter_2.jpg"
    }
  ];

  const renderMovieSection = (title, data, fallbackData) => (
    <div className="container mb-5">
      <h4 className="fw-bold mb-3">{title}</h4>
      <div style={{ display: "flex", gap: "20px", overflowX: "auto" }}>
        {(data.length > 0 ? data : fallbackData).map((item, index) => (
          <div
            key={item.id || index}
            style={{
              minWidth: "180px",
              cursor: "pointer",
              transition: "transform 0.3s"
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.transform = "scale(1)")
            }
          >
            <img
              src={getImage(item)}
              alt={item.title || item.name}
              style={{
                width: "180px",
                height: "260px",
                borderRadius: "12px",
                objectFit: "cover"
              }}
            />
            <h6 className="mt-2">
              {item.title || item.name}
            </h6>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={{ background: "#f5f5f5" }}>

      {/* BANNER */}
      <div className="container mt-4" style={{ maxWidth: "1200px" }}>
        <div style={{
          position: "relative",
          height: "500px",
          overflow: "hidden",
          borderRadius: "20px",
          boxShadow: "0 8px 25px rgba(0,0,0,0.2)"
        }}>
          <div style={{
            display: "flex",
            width: `${bannerImages.length * 100}%`,
            transform: `translateX(-${currentIndex *
              (100 / bannerImages.length)}%)`,
            transition: "transform 1.2s ease-in-out"
          }}>
            {bannerImages.map((img, index) => (
              <img
                key={index}
                src={img}
                alt="banner"
                style={{
                  width: `${100 / bannerImages.length}%`,
                  height: "500px",
                  objectFit: "cover"
                }}
              />
            ))}
          </div>
          <button onClick={prevSlide} style={arrowStyle("left")}>❮</button>
          <button onClick={nextSlide} style={arrowStyle("right")}>❯</button>
        </div>
      </div>

      {/* SEARCH */}
      <div className="container my-5">
        <div className="p-4 bg-white rounded-4 shadow-sm">
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="fw-bold">City</label>
              <select className="form-select"
                value={selectedCity}
                onChange={e => setSelectedCity(e.target.value)}>
                {cities.map(city => <option key={city}>{city}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="fw-bold">Language</label>
              <select className="form-select"
                value={selectedLanguage}
                onChange={e => setSelectedLanguage(e.target.value)}>
                <option value="">All Languages</option>
                {languages.map(lang => <option key={lang}>{lang}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <button className="btn btn-danger w-100 fw-bold"
                onClick={handleSearch}>
                Search Movies
              </button>
            </div>
          </div>
        </div>
      </div>

      {renderMovieSection("Now Showing", movies, fallbackRecommendations)}
      {renderMovieSection("Recommended For You", recommendations, fallbackRecommendations)}
      {renderMovieSection("Best Of Live Events", events, fallbackEvents)}
            {/* FOOTER */}
      <footer
        style={{
          backgroundColor: "#1c1c1c",
          color: "#ffffff",
          padding: "40px 0",
          marginTop: "50px"
        }}
      >
        <div className="container">
          <div className="row text-center text-md-start">

            <div className="col-md-4 mb-4">
              <h5 className="fw-bold">MovieMatrix</h5>
              <p style={{ color: "#ccc" }}>
                Book tickets for Movies, Events, Plays & Sports
                across India easily and quickly.
              </p>
            </div>

            <div className="col-md-4 mb-4">
              <h6 className="fw-bold">Quick Links</h6>
              <ul style={{ listStyle: "none", padding: 0, color: "#ccc" }}>
                <li style={{ cursor: "pointer" }} onClick={() => navigate("/")}>
                  Home
                </li>
                <li style={{ cursor: "pointer" }} onClick={() => navigate("/movies")}>
                  Movies
                </li>
                <li style={{ cursor: "pointer" }}>
                  Events
                </li>
                <li style={{ cursor: "pointer" }}>
                  Contact Us
                </li>
              </ul>
            </div>

            <div className="col-md-4 mb-4">
              <h6 className="fw-bold">Contact</h6>
              <p style={{ color: "#ccc" }}>
                📍 West godavari district,AP
              </p>
              <p style={{ color: "#ccc" }}>
                📧 support@moviematrix.com
              </p>
              <p style={{ color: "#ccc" }}>
                📞 +91 6304871659
              </p>
            </div>

          </div>

          <hr style={{ borderColor: "#444" }} />

          <div className="text-center" style={{ color: "#aaa", fontSize: "14px" }}>
            © 2026 MovieMatrix. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

const arrowStyle = (position) => ({
  position: "absolute",
  top: "50%",
  [position]: "20px",
  transform: "translateY(-50%)",
  background: "rgba(0,0,0,0.6)",
  color: "white",
  border: "none",
  padding: "10px 15px",
  fontSize: "22px",
  borderRadius: "50%",
  cursor: "pointer"
});

export default Home;