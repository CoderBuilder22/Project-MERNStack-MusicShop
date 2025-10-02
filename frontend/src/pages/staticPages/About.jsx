import React from "react";
import aboutImage from "../StaticUploads/AboutPage(1).jpg"; // Adjust the path if needed
import "./About.css"; 

const About = () => {
  return (
    <div className="container mt-5">
      <h2>About Us</h2>

      {/* Add the image at the top of the page */}
      <div className="text-center mb-4">
        <img
          src={aboutImage}
          alt="Our music store"
          className="img-fluid rounded"
          style={{ maxHeight: "400px" }}
        />
      </div>

      <p>
        Welcome to our online music instrument store! 🎶 We are passionate about
        music and offer a wide range of instruments for all levels: guitars,
        pianos, drums, violins, and more.
      </p>
      <p>
        Our mission is to make music accessible to everyone by providing
        high-quality products, fast delivery, and excellent customer service.
      </p>

      <h4 className="mt-4">Our Location</h4>
      <p>You can visit our main store in Ariana, Tunisia:</p>
      <div className="map-responsive">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3186.5024012223873!2d10.18973831531323!3d36.8665363799367!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1302c7a01c8f94e9%3A0x30e634d9c9cbe5a5!2sAriana%2C%20Tunisia!5e0!3m2!1sen!2stn!4v1714033458903!5m2!1sen!2stn"
          width="100%"
          height="300"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          title="Ariana Location"
        ></iframe>
      </div>
    </div>
  );
};

export default About;
