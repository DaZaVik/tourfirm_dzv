import { Link } from "react-router-dom";
import Icon from "./Icon";
import { formatPrice, formatDate, onImgError, FALLBACK_IMG } from "../utils/format";

// Карточка путёвки для публичного каталога и главной.
export default function TourCard({ tour }) {
  const soldOut = !tour.available_count || tour.available_count <= 0;
  return (
    <article className="tour-card">
      <div className="tour-card__img">
        <img src={tour.image_url || FALLBACK_IMG} alt={tour.title} loading="lazy" onError={onImgError} />
        <div className="tour-card__tags">
          {tour.is_hot && (
            <span className="badge badge--hot">
              <Icon name="fire" size={13} /> Горящий
            </span>
          )}
          {tour.tour_type && <span className="badge badge--type">{tour.tour_type}</span>}
        </div>
      </div>
      <div className="tour-card__body">
        <h3 className="tour-card__title">{tour.title}</h3>
        <div className="tour-card__meta">
          <span className="row">
            <Icon name="location" size={15} /> {tour.city}
          </span>
          <span className="row">
            <Icon name="calendar" size={15} /> {formatDate(tour.start_date)} — {formatDate(tour.end_date)}
          </span>
          <span className="row">
            <Icon name="ticket" size={15} />{" "}
            {soldOut ? (
              <span style={{ color: "var(--danger)" }}>Нет в наличии</span>
            ) : (
              <>В наличии: {tour.available_count}</>
            )}
          </span>
        </div>
        <div className="tour-card__footer">
          <div className="tour-card__price">
            {formatPrice(tour.price)} <small>/ чел.</small>
          </div>
          <Link className="btn btn--primary btn--sm" to={`/tours/${tour.id}`}>
            Подробнее
          </Link>
        </div>
      </div>
    </article>
  );
}
