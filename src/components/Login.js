import React, { useEffect, useRef, useState } from "react";
import Header from "./Header";
import { checkValidData } from "../utlis/Validate";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../utlis/userSlice";
import { LOGIN } from "../utlis/constants";
import { login, signup } from "../services/authApi";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user.currentUser);
  const [isSignInForm, setIsSignInForm] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/Browse");
    }
  }, [user, navigate]);

  const email = useRef(null);
  const password = useRef(null);
  const name = useRef(null);

  const handleButtonClick = async () => {
    const message = checkValidData(email.current.value, password.current.value);
    setErrorMessage(message);

    if (message) return;

    setIsSubmitting(true);

    try {
      if (!isSignInForm) {
        if (!name.current || !name.current.value || name.current.value.trim() === "") {
          setErrorMessage("Please enter a username");
          return;
        }

        const user = await signup({
          name: name.current.value.trim(),
          email: email.current.value,
          password: password.current.value,
        });
        dispatch(addUser(user));
        navigate("/Browse");
      } else {
        const user = await login({
          email: email.current.value,
          password: password.current.value,
        });
        dispatch(addUser(user));
        navigate("/Browse");
        setErrorMessage(null);
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSignInForm = () => {
    setIsSignInForm(!isSignInForm);
    setErrorMessage(null);
  };

  return (
    <div>
      <Header />
      <div className="absolute">
        <img src={LOGIN} alt="login background" />
      </div>
      <form
        onSubmit={(event) => { event.preventDefault(); if (!isSubmitting) void handleButtonClick(); }}
        className="w-3/12 absolute p-12 bg-black my-36 mx-auto right-0 left-0 bg-opacity-80"
      >
        <h1 className="text-white text-3xl font-bold mb-6">
          {isSignInForm ? "Sign In" : "Sign Up"}
        </h1>
        {!isSignInForm && (
          <input
            ref={name}
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="UserName"
            className="w-full p-4 mb-6 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-white"
          />
        )}
        <input
          ref={email}
          id="auth-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Email Address"
          className="w-full p-4 mb-4 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-white"
        />

        <input
          ref={password}
          id="auth-password"
          name="password"
          type="password"
          autoComplete={isSignInForm ? "current-password" : "new-password"}
          required
          placeholder="Password"
          className="w-full p-4 mb-6 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-white"
        />
        <p className="text-red-500 font-bold text-lg py-2">{errorMessage}</p>
        <button
          disabled={isSubmitting}
          className="w-full p-4 bg-red-600 text-white font-semibold rounded hover:bg-red-700 disabled:opacity-60"
          type="submit"
        >
          {isSubmitting ? "Please wait..." : isSignInForm ? "Sign In" : "Sign Up"}
        </button>
        <p className="py-4 text-white cursor-pointer" onClick={toggleSignInForm}>
          {isSignInForm
            ? "New to Netflix? Sign Up Now"
            : "Already registered? Sign In Now"}
        </p>
      </form>
    </div>
  );
};

export default Login;
