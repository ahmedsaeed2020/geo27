import { useState } from "react";
import { CONV_BADGES, V3_PHOTOS } from "./landing-v3";
import GeoLeadFormV3 from "./GeoLeadFormV3";

export default function ConversionRing({
  scenario,
  onScenario,
}: {
  scenario: number;
  onScenario: (index: number) => void;
}) {
  const [badge, setBadge] = useState(0);
  const photo = badge === 0 ? V3_PHOTOS.hrManager : CONV_BADGES[badge]!.img;
  return (
    <section className="conv wv" id="demo">
      <div className="w">
        <div className="convBox rv">
          <div className="bigRing">
            <div className="ringO">
              <div className="ringI">
                <img
                  id="convImg"
                  src={photo.src}
                  width={photo.width}
                  height={photo.height}
                  alt="مكتب تشغيل يستخدم GeoInTime"
                />
              </div>
            </div>
            <h2>
              جرّب المنصة على
              <br />
              مشكلة من شغلك.
            </h2>
            <div className="floatShot fs1">
              <img
                src={V3_PHOTOS.uiLocation.src}
                width={V3_PHOTOS.uiLocation.width}
                height={V3_PHOTOS.uiLocation.height}
                alt="لقطة الموقع من GeoInTime"
              />
            </div>
            <button
              type="button"
              className={`badge b1${badge === 0 ? " on" : ""}`}
              onMouseEnter={() => setBadge(0)}
              onFocus={() => setBadge(0)}
              onClick={() => setBadge(0)}
            >
              <span>
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                الحضور
              </span>
            </button>
            <button
              type="button"
              className={`badge b2${badge === 1 ? " on" : ""}`}
              onMouseEnter={() => setBadge(1)}
              onFocus={() => setBadge(1)}
              onClick={() => setBadge(1)}
            >
              <span>
                <svg viewBox="0 0 24 24">
                  <rect x="4" y="4" width="6" height="6" rx="2" />
                  <rect x="14" y="4" width="6" height="6" rx="2" />
                  <rect x="4" y="14" width="6" height="6" rx="2" />
                  <rect x="14" y="14" width="6" height="6" rx="2" />
                </svg>
                المواقع
              </span>
            </button>
            <button
              type="button"
              className={`badge b3${badge === 2 ? " on" : ""}`}
              onMouseEnter={() => setBadge(2)}
              onFocus={() => setBadge(2)}
              onClick={() => setBadge(2)}
            >
              <span>
                <svg viewBox="0 0 24 24">
                  <rect x="4" y="4" width="16" height="16" rx="3" />
                  <path d="M8 12l3 3 5-6" />
                </svg>
                المهام
              </span>
            </button>
          </div>
          <GeoLeadFormV3 scenario={scenario} onScenario={onScenario} />
        </div>
      </div>
    </section>
  );
}
