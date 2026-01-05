import { useEffect, useState } from "react";
import { sendOTP, verifyOTP } from "./services/otpService";
import { isEmail, isPhone } from "./utils";
import "../src/App.css";
function App() {
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("LOGIN");
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (step === "OTP" && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(interval);
    }

    if (timer === 0) {
      setCanResend(true);
    }
  }, [step, timer]);

  const handleSendOtp = async () => {
    if (!isEmail(identifier) && !isPhone(identifier)) {
      alert("Invalid email or phone number");
      return;
    }

    await sendOTP(identifier);
    setStep("OTP");
    setTimer(60);
    setCanResend(false);
  };

  const handleVerifyOtp = async () => {
    const ok = await verifyOTP(identifier, otp);
    if (ok) {
      setStep("HOME");
    } else {
      alert("Invalid OTP");
    }
  };

  const handleResendOtp = async () => {
    await sendOTP(identifier);
    setTimer(60);
    setCanResend(false);
    setOtp("");
  };

  if (step === "HOME") {
    return (
      <div className="container">
        <h1>Welcome user</h1>
        <h3>Login successfully</h3>
        <h4>to logout hit the below button</h4>
        <button onClick={() => setStep("LOGIN")}>Logout</button>
      </div>
    );
  }

  return (
    <div className="container">
      {step === "LOGIN" && (
        <>
          <h2>Login</h2>
          <input
            placeholder="Email or Phone"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <br /><br />
          <button onClick={handleSendOtp}>Send OTP</button>
        </>
      )}

      {step === "OTP" && (
        <>
          <h2>Enter OTP</h2>
          <input
            placeholder="6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <br /><br />
          <button onClick={handleVerifyOtp}>Verify OTP</button>

          <p>
            {timer > 0
              ? `Resend OTP in ${timer}s`
              : "Didn’t receive OTP?"}
          </p>

          {canResend && (
            <button onClick={handleResendOtp}>Resend OTP</button>
          )}
        </>
      )}
    </div>
  );
}

export default App;
