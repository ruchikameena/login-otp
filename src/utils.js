// simple hash function for demo purpose
export const hashOTP = (otp) => {
  return btoa(otp);
};
// this will generate the otp
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
// to verify/validate email user input
export const isEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
// to verify/validate phone no. users entered
export const isPhone = (value) =>
  /^[6-9]\d{9}$/.test(value);
