import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { Loading, ErrorState, EmptyState } from "../components/States";

export default function Inquiries() {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [receivedData, sentData] = await Promise.all([
        apiRequest("/inquiries/received"),
        apiRequest("/inquiries/sent"),
      ]);
      setReceived(receivedData.inquiries);
      setSent(sentData.inquiries);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  if (loading) return <Loading message="Loading inquiries…" />;
  if (error) {
    return (
      <main className="container">
        <ErrorState message={error} onRetry={fetchInquiries} />
      </main>
    );
  }

  return (
    <main className="container">
      <div className="page-heading">
        <h1>Inquiries</h1>
      </div>

      <h2>Received for my listings ({received.length})</h2>
      {received.length === 0 ? (
        <EmptyState
          title="No inquiries received yet"
          message="When someone contacts you about your listing, their message will appear here."
        />
      ) : (
        <section className="list-rows">
          {received.map((inquiry) => (
            <article key={inquiry._id} className="inquiry-card">
              <p className="inquiry-meta">
                <strong>{inquiry.name}</strong> · {inquiry.email}
                {inquiry.phone ? ` · ${inquiry.phone}` : ""} · {formatDate(inquiry.createdAt)}
              </p>
              <p>
                About:{" "}
                {inquiry.listing ? (
                  <Link to={`/listings/${inquiry.listing._id}`}>{inquiry.listing.title}</Link>
                ) : (
                  "a listing that was deleted"
                )}
              </p>
              <p className="inquiry-message">“{inquiry.message}”</p>
              <a className="btn btn-outline btn-small" href={`mailto:${inquiry.email}`}>
                Reply by email
              </a>
            </article>
          ))}
        </section>
      )}

      <h2 className="section-gap">Sent by me ({sent.length})</h2>
      {sent.length === 0 ? (
        <EmptyState
          title="You have not sent any inquiry yet"
          message="Open a home you like and use the contact form to message its owner."
          action={<Link to="/" className="btn btn-primary">Browse homes</Link>}
        />
      ) : (
        <section className="list-rows">
          {sent.map((inquiry) => (
            <article key={inquiry._id} className="inquiry-card">
              <p className="inquiry-meta">{formatDate(inquiry.createdAt)}</p>
              <p>
                About:{" "}
                {inquiry.listing ? (
                  <Link to={`/listings/${inquiry.listing._id}`}>{inquiry.listing.title}</Link>
                ) : (
                  "a listing that was deleted"
                )}
              </p>
              <p className="inquiry-message">“{inquiry.message}”</p>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
