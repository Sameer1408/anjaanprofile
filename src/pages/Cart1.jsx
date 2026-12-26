import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer1 from "../components/Footer1";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Cart.css";

// ✅ 1. Import Redux Hooks and Action
import { useDispatch } from "react-redux";
import { fetchCartCount } from "../redux/cartSlice";

const Cart = () => {
  const [paintings, setPaintings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState("bag"); 
  const navigate = useNavigate();

  // ✅ 2. Initialize Dispatch
  const dispatch = useDispatch();

  // States
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmedOrderDetails, setConfirmedOrderDetails] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("ONLINE");
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [address, setAddress] = useState({
    fullName: "", mobile: "", pincode: "", city: "", state: "", country: "India", addressLine: "", landmark: "",
  });

  useEffect(() => {
    fetchCartItems();
    window.scrollTo(0, 0);
  }, []);

  // ✅ FETCH CART LOGIC (Fixed seriesBundle check)
  const fetchCartItems = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        alert("Please login to view your cart.");
        navigate("/signUp");
        return;
      }

      const res = await axios.get("http://localhost:8080/api/cart/my", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formattedItems = res.data.map(item => {
        // --- BUNDLE LOGIC ---
        // ✅ Changed 'item.isSeriesBundle' to 'item.seriesBundle' matching Spring Boot JSON mapping
        if (item.seriesBundle === true) {
            return {
                cartId: item.id,
                title: `${item.seriesName} (Complete Series)`,
                price: item.price,
                isBundle: true,
                artist: item.bundleItems?.[0]?.artist || "Anjaan Vivek",
                includedPaintings: item.bundleItems || [], 
                coverImage: item.painting?.images?.[0]?.imageUrl
            };
        } 
        // --- SINGLE PAINTING LOGIC ---
        else {
            return {
                cartId: item.id,
                title: item.painting?.title,
                price: item.price,
                artist: item.painting?.artist,
                size: item.painting?.size,
                isBundle: false,
                images: item.painting?.images,
                sold: item.painting?.sold
            };
        }
      });

      setPaintings(formattedItems || []);
      
      // Optional: Sync Redux here too just in case
      dispatch(fetchCartCount());

    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatName = (name) =>
    name?.toLowerCase().split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  // ✅ REMOVE LOGIC
  const handleRemoveFromCart = async (cartId) => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      await axios.delete(`http://localhost:8080/api/cart/remove/${cartId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 1. Update Local State (Immediate UI removal)
      setPaintings((prev) => prev.filter((p) => p.cartId !== cartId));

      // 2. ✅ Update Redux Global State (Updates Navbar Badge)
      dispatch(fetchCartCount());

    } catch (err) {
      console.error("Error removing:", err);
      alert("Failed to remove item.");
    }
  };

  const validateAddress = () => {
    const { fullName, mobile, pincode, city, state, addressLine } = address;
    if (!fullName || !mobile || !pincode || !city || !state || !addressLine) {
      alert("Please fill all required address fields.");
      return false;
    }
    if (!/^\d{10}$/.test(mobile)) {
      alert("Enter a valid 10 digit mobile number.");
      return false;
    }
    return true;
  };

  const handleCreateOrderAndPay = async () => {
    if (paintings.length === 0) {
      alert("Your cart is empty.");
      return;
    }
    if (!validateAddress()) return;

    const token = localStorage.getItem("authToken");
    setCreatingOrder(true);

    try {
      const res = await axios.post(
        "http://localhost:8080/api/orders/create",
        { address: { ...address }, paymentMethod: paymentMethod },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = res.data;

      if (data.status === "COD_SUCCESS") {
        setConfirmedOrderDetails({
          orderId: data.orderId,
          amount: data.amount * 100,
          itemCount: paintings.length
        });
        setPaintings([]);
        setStep("bag");
        setShowSuccessModal(true);
        
        // ✅ Update Redux (Cart is now empty)
        dispatch(fetchCartCount());

      } else {
        const { orderId, amount, currency, razorpayOrderId, razorpayKey } = data;
        setConfirmedOrderDetails({ orderId, amount, itemCount: paintings.length });
        
        openRazorpayCheckout({
          razorpayKey: razorpayKey || "rzp_test_RhhFBGZOn8aQPO",
          amount,
          currency,
          orderId,
          razorpayOrderId,
        });
      }
    } catch (err) {
      console.error("Error creating order:", err);
      alert(err.response?.data?.message || "Failed to create order.");
    } finally {
      setCreatingOrder(false);
    }
  };

  const openRazorpayCheckout = ({ razorpayKey, amount, currency, orderId, razorpayOrderId }) => {
    const options = {
      key: razorpayKey,
      amount: amount,
      currency: currency || "INR",
      name: "Anjaan’s World",
      description: `Order #${orderId}`,
      order_id: razorpayOrderId,
      handler: async function (response) {
        setPaymentProcessing(true);
        try {
          const token = localStorage.getItem("authToken");
          await axios.post(
            "http://localhost:8080/api/orders/confirm",
            {
              orderId: orderId.toString(),
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setPaintings([]);
          setStep("bag");
          setShowSuccessModal(true);

          // ✅ Update Redux (Cart is now empty)
          dispatch(fetchCartCount());

        } catch (err) {
          alert("Payment verification failed.");
        } finally {
          setPaymentProcessing(false);
        }
      },
      prefill: { name: address.fullName, contact: address.mobile },
      theme: { color: "#000000" },
    };
    if (!window.Razorpay) { alert("Razorpay SDK not loaded."); return; }
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const estimatedTotal = paintings.reduce((sum, p) => sum + (p.price || 0), 0);

  if (loading) return <div className="loading_div"><p>Loading your cart...</p></div>;

  return (
    <>
      {/* <Navbar /> */}
      <div>
        <div className="top_banner" style={{ height: "40vh" }}>
          <h1>Just One Step Ahead</h1>
          <p>The Historic Exhibition</p>
        </div>
        <div className="cart_div">
          <div className="card_top_breadcrumb">
            <h4>{step === "bag" ? "Cart" : step === "address" ? "Address" : "Payment"}</h4>
            <div className="order_process">
              <p onClick={() => setStep("bag")} className={step === "bag" ? "active_step" : ""}>BAG</p>
              <p>---------</p>
              <p onClick={() => setStep("address")} className={step === "address" ? "active_step" : ""}>ADDRESS</p>
              <p>---------</p>
              <p onClick={() => setStep("payment")} className={step === "payment" ? "active_step" : ""}>PAYMENT</p>
            </div>
            <div className="secure-box"><i className="fa-solid fa-shield-halved"></i><p>100% Secure</p></div>
          </div>

          <div className="cart">
            {/* --- BAG VIEW --- */}
            {step === "bag" && (
              <div className="cart_items">
                {paintings.length === 0 ? (
                  <p className="empty_cart_msg">Your cart is empty.</p>
                ) : (
                  paintings.map((item) => (
                    <div className="offer_model_painting_cart" key={item.cartId}>
                      
                      {/* Left Image (Use Cover for Bundle, Single for Single) */}
                      <div
                        className="offer_painting_image_cart"
                        style={{
                          backgroundImage: `url(${item.isBundle ? item.coverImage : item.images?.[0]?.imageUrl})`,
                          backgroundSize: "contain",
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "center",
                        }}
                      ></div>

                      <div className="offer_painting_details_cart">
                        <p className="offer_paiting_title_cart">{item.title}</p>
                        <p className="offer_paiting_other_detail_cart">By {formatName(item.artist)}</p>
                        <p className="offer_paiting_title_cart">₹ {item.price?.toLocaleString("en-IN")}</p>
                        
                        {/* --- BUNDLE UI --- */}
                        {item.isBundle ? (
                            <div className="bundle_details_box">
                                <span className="bundle_tag">Bundle Deal (15% OFF)</span>
                                <p className="bundle_includes_label">Includes {item.includedPaintings.length} items:</p>
                                <div className="bundle_thumbnails">
                                    {item.includedPaintings.map((p, idx) => (
                                        <div key={idx} className="thumb_wrapper">
                                            <img 
                                                src={p.images?.[0]?.imageUrl} 
                                                alt={p.title} 
                                                className="bundle_thumb_img"
                                                title={p.title}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            // --- SINGLE UI ---
                            <>
                                <p className="offer_paiting_other_detail_cart">size: {item.size || "N/A"}</p>
                                {item.sold && <div className="sold_indicator">❌ SOLD OUT</div>}
                            </>
                        )}

                        <i
                          className="fa-solid fa-xmark remove_from_cart"
                          onClick={() => handleRemoveFromCart(item.cartId)}
                          title={item.isBundle ? "Remove Series" : "Remove Item"}
                        ></i>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* --- ADDRESS VIEW --- */}
            {step === "address" && (
               <div className="cart_items">
                 <div className="address_div">
                   <form className="address_form" onSubmit={(e) => { e.preventDefault(); if (validateAddress()) setStep("payment"); }}>
                     <div className="form_row">
                       <div className="form_group"><label>Full Name</label><input type="text" name="fullName" value={address.fullName} onChange={handleAddressChange} required /></div>
                       <div className="form_group"><label>Mobile Number</label><input type="text" name="mobile" value={address.mobile} onChange={handleAddressChange} required /></div>
                     </div>
                     <div className="form_row">
                         <div className="form_group"><label>Pincode</label><input type="text" name="pincode" value={address.pincode} onChange={handleAddressChange} required /></div>
                         <div className="form_group"><label>City</label><input type="text" name="city" value={address.city} onChange={handleAddressChange} required /></div>
                     </div>
                     <div className="form_row">
                         <div className="form_group"><label>State</label><input type="text" name="state" value={address.state} onChange={handleAddressChange} required /></div>
                         <div className="form_group"><label>Country</label><input type="text" name="country" value={address.country} onChange={handleAddressChange} /></div>
                     </div>
                     <div className="form_group"><label>Address</label><textarea name="addressLine" value={address.addressLine} onChange={handleAddressChange} required></textarea></div>
                     <div className="form_group"><label>Landmark</label><input type="text" name="landmark" value={address.landmark} onChange={handleAddressChange} /></div>

                     <div className="form_buttons">
                       <button type="button" className="btn btn-outline-dark" onClick={() => setStep("bag")}>Back to Cart</button>
                       <button type="submit" className="btn btn-dark">Continue to Payment</button>
                     </div>
                   </form>
                 </div>
               </div>
            )}

            {/* --- PAYMENT VIEW --- */}
            {step === "payment" && (
               <div className="cart_items">
                 <div className="payment_div">
                   <h5 className="payment_header">Select Payment Method</h5>
                   <div className="payment_options">
                     <label className={`payment_option ${paymentMethod === "ONLINE" ? "selected" : ""}`}>
                       <input type="radio" name="pay_method" value="ONLINE" checked={paymentMethod === "ONLINE"} onChange={(e) => setPaymentMethod(e.target.value)} />
                       <span><strong>Online Payment</strong> (Razorpay)<br /><small>UPI, Cards, Wallets</small></span>
                     </label>
                     <label className={`payment_option ${paymentMethod === "COD" ? "selected" : ""}`}>
                       <input type="radio" name="pay_method" value="COD" checked={paymentMethod === "COD"} onChange={(e) => setPaymentMethod(e.target.value)} />
                       <span><strong>Cash on Delivery</strong><br /><small>Pay via Cash/UPI</small></span>
                     </label>
                   </div>
                   <button className="btn btn-dark pay_btn" onClick={handleCreateOrderAndPay} disabled={creatingOrder || paymentProcessing}>
                     {creatingOrder ? "Processing..." : `Pay ₹${estimatedTotal.toLocaleString("en-IN")}`}
                   </button>
                   <button type="button" className="btn btn-outline-dark back_btn" onClick={() => setStep("address")}>Back</button>
                 </div>
               </div>
            )}

            {/* --- SUMMARY SIDEBAR --- */}
            <div className="total_history">
              <div className="total_amount_div">
                <h5 className="price_details_header">Price Details ({paintings.length} items)</h5>
                <div className="total_line"><p>Estimated Total</p><p>₹ {estimatedTotal.toLocaleString("en-IN")}</p></div>
                <div className="total_line"><p>Delivery</p><p>Free</p></div>
                <div className="total_line total_final"><p>Total Payable</p><p>₹ {estimatedTotal.toLocaleString("en-IN")}</p></div>
                {step === "bag" && (
                  <button className="btn btn-outline-dark checkout_btns" onClick={() => { if (paintings.length === 0) { alert("Cart is empty"); return; } setStep("address"); }}>Proceed</button>
                )}
              </div>
            </div>

          </div>
        </div>
        <Footer1 />
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="success_modal_overlay">
          <div className="success_modal_content">
             <div className="success_icon_circle"><i className="fa-solid fa-check"></i></div>
             <h2>Order Placed!</h2>
             <div className="order_summary_box">
                 <div className="summary_row"><span>Order ID:</span><strong>#{confirmedOrderDetails?.orderId}</strong></div>
                 <div className="summary_row"><span>Amount:</span><strong>₹ {(confirmedOrderDetails?.amount / 100).toLocaleString("en-IN")}</strong></div>
             </div>
             <div className="modal_buttons">
               <button className="btn btn-outline-dark" onClick={() => navigate("/myOrders")}>View Orders</button>
               <button className="btn btn-dark" onClick={() => navigate("/")}>Continue Shopping</button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;