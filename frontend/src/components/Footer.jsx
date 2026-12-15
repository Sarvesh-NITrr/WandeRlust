import "./footer.css";
const Footer = () => {
  return (
    <footer>
      <div className="f-info">
        <div className="f-info-social">
          <i className="fa-brands fa-square-facebook"></i>
          <i className="fa-brands fa-square-instagram"></i>
          <i className="fa-brands fa-linkedin"></i>
        </div>
        <div className="f-info-name">&copy; Wander Lust Private Limited</div>
        <div className="f-info-links">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
