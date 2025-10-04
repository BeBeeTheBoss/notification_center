import axios from "axios";

const createAPI = (system) => {
  let host;

  switch (system) {
    case "return_and_exchange":
      host = "192.168.2.222:8088";
      break;
    default:
      host = "127.0.0.1";
  }

  console.log(host);
  

  return axios.create({
    baseURL: `http://${host}/api`,
  });
};

export default createAPI;
