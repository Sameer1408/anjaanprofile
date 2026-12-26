import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer1 from "../components/Footer1";
import axios from "axios";
import { motion } from "framer-motion";
import "./SeriesDetails.css";

// =========================================================
// 1. THE "MAP" COMPONENT (Handles Unique Local State)
// =========================================================
const SeriesItem = ({ painting, wishlist, handleAddToWishlist }) => {
    const navigate = useNavigate();

    // --- LOCAL STATE (Specific to this painting only) ---
    const [paintingIndex, setPaintingIndex] = useState(0);
    const [zoomStyle, setZoomStyle] = useState({
        backgroundPosition: "center",
        backgroundSize: "contain",
        cursor: "zoom-in"
    });
    const [openDropdowns, setOpenDropdowns] = useState([]);
    const [readMore, setReadMore] = useState(false);

    // --- Helpers ---
    const formatName = (name) =>
        name?.toLowerCase().split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

    const story_str = "When Hanuman was a child, he was incredibly powerful, playful, and full of divine energy...";

    // --- Zoom Logic ---
    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.target.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setZoomStyle({
            backgroundPosition: `${x}% ${y}%`,
            backgroundSize: "200%", 
            cursor: "crosshair"
        });
    };

    const handleMouseLeave = () => {
        setZoomStyle({
            backgroundPosition: "center",
            backgroundSize: "contain",
            cursor: "zoom-in"
        });
    };

    // --- Dropdown Logic ---
    const toggleDropdown = (section) => {
        setOpenDropdowns((prev) =>
            prev.includes(section) ? prev.filter((item) => item !== section) : [...prev, section]
        );
    };
    const isOpen = (section) => openDropdowns.includes(section);

    // --- Add To Cart (Single Item) ---
    const handleAddToCart = async () => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            alert("Please login to add items to your cart 🛒");
            navigate("/signUp");
            return;
        }
        try {
            await axios.post(
                `http://localhost:8080/api/cart/add/${painting.id}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Painting added to cart successfully 🛒");
        } catch (err) {
            if (err.response?.status === 409) alert("This painting is already in your cart!");
            else alert("Something went wrong.");
        }
    };

    return (
        <div className="painting_container" style={{ marginBottom: "120px", borderBottom: "1px solid #eee", paddingBottom: "60px" }}>
            {/* Left - Painting images */}
            <div className="big_image">
                <div
                    className="painting_img"
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    style={{
                        backgroundImage: `url(${painting?.images[paintingIndex]?.imageUrl})`,
                        backgroundPosition: zoomStyle.backgroundPosition,
                        backgroundSize: zoomStyle.backgroundSize,
                        cursor: zoomStyle.cursor,
                        transition: "background-size 0.2s ease-out"
                    }}
                ></div>
                <div className="painting_options">
                    {painting.images?.slice(0, 2).map((img, idx) => (
                        <div
                            key={idx}
                            className="painting_option1"
                            style={{
                                backgroundImage: `url(${img.imageUrl})`,
                                borderColor: `${paintingIndex === idx ? "white" : "#414141ff"}`,
                            }}
                            onClick={() => setPaintingIndex(idx)}
                        ></div>
                    ))}
                </div>
            </div>

            {/* Right - Painting details */}
            <motion.div
                className="details-right"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
            >
                <span className="artist-label">By {formatName(painting.artist)}</span>
                <h1 className="art-title">{painting.title}</h1>

                <div className="specs-row">
                    <span>{painting.size || "Size N/A"}</span>
                    <span className="separator">•</span>
                    <span>{painting.material || "Mixed Media"}</span>
                    <span className="separator">•</span>
                    <span>Original</span>
                </div>

                <p className="art-price">₹ {painting.price?.toLocaleString("en-IN")}</p>

                <div className="action-buttons-group">
                    <button
                        className={`btn-wishlist-main ${wishlist.includes(painting.id) ? 'active' : ''}`}
                        onClick={() => handleAddToWishlist(painting.id)}
                    >
                        <i className={`fa-${wishlist.includes(painting.id) ? 'solid' : 'regular'} fa-heart`}></i>
                    </button>
                </div>
 
                <div className="art-story">
                    <h3>The Narrative</h3>
                    <p>
                        {readMore ? painting?.story : `${painting?.story?.substring(0, 200)}...`}
                        <span className="read-more-link" onClick={() => setReadMore(!readMore)}>
                            {readMore ? " Read Less" : " Read More"}
                        </span>
                    </p>
                </div>

                {/* Dropdowns */}
                {/* {['Care', 'International'].map((section) => (
                    <div className="dropDown" key={section}>
                        <div className="dropDownHeader" onClick={() => toggleDropdown(section)}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <i className={section === 'Care' ? "fa-regular fa-heart" : "fa-solid fa-earth-americas"}></i>
                                <h5>{section === 'Care' ? 'Care' : 'Available to Sale International'}</h5>
                            </div>
                            <i className={`fa-solid fa-angle-down`} style={{ transform: isOpen(section) ? "rotate(180deg)" : "rotate(0deg)", transition: "0.3s" }}></i>
                        </div>
                        <div className={`dropDownContent1 ${isOpen(section) ? "open" : ""}`}>
                            <p>{story_str}</p>
                        </div>
                    </div>
                ))} */}
            </motion.div>
        </div>
    );
};


// =========================================================
// 2. THE "COMMON PLACE" (Parent Component)
// =========================================================
const SeriesDetails = () => {
    const { seriesName } = useParams();
    const [paintings, setPaintings] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const token = localStorage.getItem("authToken");

    // ✅ Offer Modal States (FOR SERIES)
    const [selectedOfferType, setSelectedOfferType] = useState(null); // 'offer1', 'offer2', 'custom'
    const [customOfferAmount, setCustomOfferAmount] = useState("");
    const [offerMessage, setOfferMessage] = useState("");

    // Animation
    const fadeInUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    useEffect(() => {
        fetchSeries();
        fetchWishlist();
        window.scrollTo(0, 0);
    }, [seriesName]);

    const fetchSeries = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/paintings/all");
            const seriesData = res.data.filter(
                (p) => p.series && p.series.toLowerCase() === decodeURIComponent(seriesName).toLowerCase()
            );
            setPaintings(seriesData);
        } catch (err) {
            console.error("Error fetching series:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchWishlist = async () => {
        if (!token) return;
        try {
            const res = await axios.get("http://localhost:8080/api/wishlist", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setWishlist(res.data.map((item) => item.painting.id));
        } catch (err) {
            console.error("Error fetching wishlist:", err);
        }
    };

    const handleAddToWishlist = async (paintingId) => {
        if (!token) {
            alert("Please log in to add items to wishlist.");
            return;
        }
        try {
            await axios.post(`http://localhost:8080/api/wishlist/add/${paintingId}`, {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setWishlist((prev) =>
                prev.includes(paintingId) ? prev.filter((id) => id !== paintingId) : [...prev, paintingId]
            );
        } catch (err) {
            alert("Failed to update wishlist.");
        }
    };

    // ✅ Calculations for Bundle
    const totalPrice = paintings.reduce((sum, p) => sum + (p.price || 0), 0);
    const discountAmount = totalPrice * 0.15;
    const bundlePrice = totalPrice - discountAmount;

    const handleAddSeriesToCart = async () => {
        if (!token) {
            alert("Please log in to purchase.");
            navigate("/signUp");
            return;
        }
        try {
            await axios.post(
                "http://localhost:8080/api/cart/add/series",
                { seriesName: decodeURIComponent(seriesName) },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Complete Series added to Cart with 15% Discount! 🎉");
            navigate("/cart");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to add series to cart.");
        }
    };

    // ✅ SUBMIT SERIES OFFER
    const handleSubmitOffer = async () => {
        if (!token) {
            alert("Please login first");
            navigate("/signUp");
            return;
        }
        if (!selectedOfferType) {
            alert("Please select an offer option.");
            return;
        }

        let finalAmount = 0;
        // Logic: Offers are based on BUNDLE PRICE (already discounted), or Custom
        if (selectedOfferType === 'offer1') finalAmount = bundlePrice * 0.90; // 10% OFF Bundle Price
        else if (selectedOfferType === 'offer2') finalAmount = bundlePrice * 0.85; // 15% OFF Bundle Price
        else if (selectedOfferType === 'custom') finalAmount = parseFloat(customOfferAmount);

        if (!finalAmount || finalAmount <= 0) {
            alert("Please enter a valid amount.");
            return;
        }

        try {
            await axios.post(
                "http://localhost:8080/api/offers/make/series",
                {
                    seriesName: decodeURIComponent(seriesName),
                    offerAmount: finalAmount,
                    message: offerMessage
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Series Offer submitted successfully! You can track it in your profile.");
            
            // Close Modal (Bootstrap way)
            const modalElement = document.getElementById('seriesOfferModal');
            const modalInstance = window.bootstrap.Modal.getInstance(modalElement);
            modalInstance?.hide();

            // Reset
            setSelectedOfferType(null);
            setCustomOfferAmount("");
            setOfferMessage("");
        } catch (err) {
            console.error("Offer Error:", err);
            alert("Failed to submit offer.");
        }
    };

    if (loading) return <div className="loading-div">Loading Collection...</div>;

    if (paintings.length === 0) {
        return (
            <div className="series-not-found">
                <h2>Series Not Found</h2>
                <button onClick={() => navigate("/")}>Go Home</button>
            </div>
        );
    }

    // Cover image for modal (First painting in series)
    const coverImage = paintings[0]?.images?.[0]?.imageUrl;

    return (
        <>
            {/* <Navbar /> */}
            <div className="series-details-page">

                {/* --- HEADER --- */}
                <motion.div
                    className="series-header-section"
                    initial="hidden"
                    animate="visible"
                    variants={fadeInUp}
                >
                    <span className="series-label">Exclusive Collection</span>
                    <h1 className="series-main-title">{decodeURIComponent(seriesName)}</h1>
                    <p className="series-description">
                        This collection features {paintings.length} unique masterpieces.
                        Each piece tells a part of the story. Owning the complete series ensures the narrative remains unbroken.
                    </p>
                </motion.div>

                {/* --- LIST OF PAINTINGS --- */}
                <div className="series-items-list" style={{ marginTop: "50px" }}>
                    {paintings.map((painting) => (
                        <SeriesItem
                            key={painting.id}
                            painting={painting}
                            wishlist={wishlist}
                            handleAddToWishlist={handleAddToWishlist}
                        />
                    ))}
                </div>

                {/* --- STICKY FOOTER --- */}
                <motion.div
                    className="series-action-bar"
                    initial={{ y: 100 }}
                    animate={{ y: 0 }}
                    transition={{ delay: 1, type: "spring" }}
                >
                    <div className="price-breakdown">
                        <div className="original-total">
                            Total Value: <span style={{ textDecoration: "line-through" }}>₹ {totalPrice.toLocaleString("en-IN")}</span>
                        </div>
                        <div className="bundle-total">
                            Bundle Price: <span>₹ {bundlePrice.toLocaleString("en-IN")}</span>
                            <span className="save-badge">SAVE 15%</span>
                        </div>
                    </div>

                    <div className="action-buttons">
                        <button className="btn-contact" onClick={() => window.open("https://wa.me/919300847841", "_blank")}>
                            Contact Artist
                        </button>

                        {/* ✅ NEW: Make Offer Button (Triggers Modal) */}
                        <button 
                            className="btn-offer-series" 
                            data-bs-toggle="modal" 
                            data-bs-target="#seriesOfferModal"
                            disabled={paintings.some(p => p.sold)}
                        >
                            Make Offer
                        </button>

                        <button
                            className="btn-buy-series"
                            onClick={handleAddSeriesToCart}
                            disabled={paintings.some(p => p.sold)}
                        >
                            {paintings.some(p => p.sold) ? "Series Unavailable (Item Sold)" : "Buy Complete Series"}
                        </button>
                    </div>
                </motion.div>

            </div>

            {/* ✅ MAKE OFFER MODAL (FOR COMPLETE SERIES) */}
            <div className="modal fade" id="seriesOfferModal" tabIndex="-1" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="offer_model">
                            <div className="offer_header">
                                <h4>Make An Offer: <span>{decodeURIComponent(seriesName)}</span></h4>
                                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div className="offer_scroll">
                                <div className="offer_model_painting">
                                    <div
                                        className="offer_painting_image"
                                        style={{
                                            backgroundImage: `url(${coverImage})`,
                                        }}
                                    ></div>
                                    <div className="offer_painting_details">
                                        <p className="offer_paiting_title">Complete Series ({paintings.length} Items)</p>
                                        <p className="offer_paiting_title">Listed Price: ₹ {bundlePrice.toLocaleString("en-IN")}</p>
                                        <p className="offer_paiting_other_detail" style={{color:"green"}}>Includes 15% Bundle Discount applied.</p>
                                    </div>
                                </div>

                                <div className="make_offer">
                                    <h5 className="offer_step">Step 1: Choose your offer</h5>
                                    <div className="offer_cards">
                                        <div 
                                            className={`offer_card ${selectedOfferType === "offer1" ? "selected" : ""}`}
                                            onClick={() => setSelectedOfferType("offer1")}
                                        >
                                            <input type="radio" checked={selectedOfferType === "offer1"} readOnly />
                                            <label>₹{(bundlePrice * 0.90).toLocaleString("en-IN")} (Extra 10% OFF)</label>
                                            <p className="offer_text">High chance of acceptance.</p>
                                        </div>

                                        <div 
                                            className={`offer_card ${selectedOfferType === "offer2" ? "selected" : ""}`}
                                            onClick={() => setSelectedOfferType("offer2")}
                                        >
                                            <input type="radio" checked={selectedOfferType === "offer2"} readOnly />
                                            <label>₹{(bundlePrice * 0.85).toLocaleString("en-IN")} (Extra 15% OFF)</label>
                                            <p className="offer_text">Moderate chance of acceptance.</p>
                                        </div>

                                        <div 
                                            className={`offer_card ${selectedOfferType === "custom" ? "selected" : ""}`}
                                            onClick={() => setSelectedOfferType("custom")}
                                        >
                                            <input type="radio" checked={selectedOfferType === "custom"} readOnly />
                                            <label>Custom Offer</label>
                                            {selectedOfferType === "custom" && (
                                                <input 
                                                    type="number" 
                                                    className="custom_input" 
                                                    placeholder="Enter Amount" 
                                                    value={customOfferAmount}
                                                    onChange={(e) => setCustomOfferAmount(e.target.value)}
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <div className="offer_message_section">
                                        <h5 className="offer_step">Step 2: Add a Message (Optional)</h5>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            placeholder="Write a message to the artist..."
                                            value={offerMessage}
                                            onChange={(e) => setOfferMessage(e.target.value)}
                                        ></textarea>
                                    </div>

                                    <button className="submit_offer_btn" onClick={handleSubmitOffer}>
                                        Submit Series Offer
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer1 />
        </>
    );
};

export default SeriesDetails;