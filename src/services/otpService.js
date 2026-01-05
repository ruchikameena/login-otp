import { db } from "../firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { generateOTP, hashOTP } from "../utils";

export const sendOTP = async (identifier) => {
  const otp = generateOTP();
  const otpHash = hashOTP(otp);
  const traceId = uuidv4();

  // store OTP status
  await addDoc(collection(db, "otp_requests"), {
    identifier,
    otpHash,
    status: "PENDING",
    attempts: 0,
    resendCount: 0,
    expiresAt: Date.now() + 60 * 1000,
    createdAt: Date.now(),
  });

  // audit otp log
  await addDoc(collection(db, "audit_logs"), {
    traceId,
    api: "SEND_OTP",
    step: "OTP_GENERATED",
    status: "SUCCESS",
    message: "OTP generated successfully",
    identifier,
    timestamp: Date.now(),
  });

  console.log("OTP (demo only):", otp); // show in console and to be used by user
};

export const verifyOTP = async (identifier, enteredOtp) => {
  const q = query(
    collection(db, "otp_requests"),
    where("identifier", "==", identifier),
    where("status", "==", "PENDING")
  );

  const snap = await getDocs(q);
  if (snap.empty) return false;

  const docRef = snap.docs[0].ref;
  const data = snap.docs[0].data();

  if (Date.now() > data.expiresAt) {
    await updateDoc(docRef, { status: "EXPIRED" });
    return false;
  }

  if (hashOTP(enteredOtp) === data.otpHash) {
    await updateDoc(docRef, { status: "VERIFIED" });
    return true;
  } else {
    await updateDoc(docRef, { attempts: data.attempts + 1 });
    return false;
  }
};
