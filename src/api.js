import { API_URL } from "./config";

export class ApiError extends Error {
  constructor(message, status, detail) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export async function apiRequest(url, options = {}) {
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new ApiError("Unable to connect to the server.", 0);
  }

  if (response.status === 204) {
    return null;
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = result?.detail;

    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : typeof detail === "string"
        ? detail
        : `Request failed (${response.status})`;

    throw new ApiError(message, response.status, detail);
  }

  return result;
}

function request(path, options = {}) {
  return apiRequest(`${API_URL}${path}`, options);
}

export function getTrades(limit = 1000, offset = 0) {
  return request(`/trades?limit=${limit}&offset=${offset}`);
}


export function getHoldings() {
  return request("/holdings");
}


export function createTrade(trade) {
  return request("/trades", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(trade),
  });
}

export function deleteTrade(id) {
  return request(`/trades/${id}`, {
    method: "DELETE",
  });
}

export function updateTrade(id, trade) {
  return request(`/trades/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(trade),
  });
}

export function searchTrades(params = {}, signal) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });

  return request(`/trades/search?${query.toString()}`, {
    signal,
  });
}