import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removeUser } from "../utlis/userSlice";
import { LOGO } from "../utlis/constants";
import { toggleGptSearchView } from "../utlis/gptSlice";
import { logout } from "../services/authApi";

const Header = () => {
  const user = useSelector((store) => store.user.currentUser);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      dispatch(removeUser());
      navigate("/");
    }
  };

  return (
    <div className="absolute px-8 py-2 bg-gradient-to-b from-black z-10 w-full flex justify-between items-center">
      <img className="w-44" src={LOGO} alt="Logo" />
      {user && (
        <div className="flex items-center">
          <button
            onClick={() => dispatch(toggleGptSearchView())}
            className="mr-3 bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            GPT Search
          </button>
          <span className="text-white mr-4">{user.name || user.email}</span>
          <button
            onClick={handleSignOut}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
};

export default Header;
