import React, { useEffect } from "react";
import Login from "./Login";
import Browse from "./Browse";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addUser, removeUser, setAuthLoading } from "../utlis/userSlice";
import { getAccessToken } from "../services/apiClient";
import { getMe } from "../services/authApi";

const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/Browse",
    element: <Browse />,
  },
]);

const Body = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const restoreSession = async () => {
      if (!getAccessToken()) {
        dispatch(removeUser());
        return;
      }

      try {
        const user = await getMe();
        dispatch(addUser(user));
      } catch (error) {
        dispatch(removeUser());
      } finally {
        dispatch(setAuthLoading(false));
      }
    };

    restoreSession();
  }, [dispatch]);

  return (
    <div>
      <RouterProvider router={appRouter} />
    </div>
  );
};

export default Body;
