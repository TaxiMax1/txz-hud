import { useState, useEffect } from 'react';
import logo from './assets/logo.png'
import wallet from './assets/wallet.png';
import moneybag from './assets/money-bag.png';
import creditcard from './assets/credit-card.png';
const crosshairModules = import.meta.glob('./assets/crosshairs/*.png', { eager: true });
const crosshairs = Object.values(crosshairModules).map((mod) => mod.default);

function getAspectLabel(ratio) {
  const standardRatios = {
    1.25: "5:4",
    1.33: "4:3",
    1.5: "3:2",
    1.6: "16:10",
    1.67: "5:3",
    1.78: "16:9",
    2.33: "21:9"
  };

  const closest = Object.keys(standardRatios).reduce((prev, curr) =>
    Math.abs(curr - ratio) < Math.abs(prev - ratio) ? curr : prev
  );

  return standardRatios[closest] || "16:10";
}

function App() {
  const [health, setHealth] = useState(0);
  const [armor, setArmor] = useState(0);
  const [hunger, setHunger] = useState(0);
  const [thirst, setThirst] = useState(0);
  
  const [talking, setTalking] = useState(false)
  const [isRadioTalking, setIsRadioTalking] = useState(false)
  const [voiceRange, setVoiceRange] = useState(2); 

  const [aspectRatio, setAspectRatio] = useState(null);
  const [aspectLabel, setAspectLabel] = useState('');

  const [time, setTime] = useState("");
  const [direction, setDirection] = useState("");
  const [street, setStreet] = useState("");
  const [zone, setZone] = useState("");

  const [dateTime, setDateTime] = useState("00/00/0000 00:00:00")
  const [playersOnline, setPlayersOnline] = useState(0)
  const [playerId, setPlayerId] = useState(0)

  const [showInfoBar, setShowInfoBar] = useState(false);
  const [job, setJob] = useState("");
  const [grade, setGrade] = useState("");
  const [bank, setBank] = useState(0);
  const [money, setMoney] = useState(0);
  const [blackMoney, setBlackMoney] = useState(0);

  const [isInVehicle, setIsInVehicle] = useState(false);
  const [fuelLevel, setFuelLevel] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [gear, setGear] = useState(0);
  const [prevSpeed, setPrevSpeed] = useState(0);
  
  const [acceleration, setAcceleration] = useState(0)
  const maxSpeedBars = 18; 
  const clampedAcc = Math.max(0, Math.min(acceleration, 50))
  const activeBars = Math.floor((clampedAcc / 15) * maxSpeedBars)

  const [showSettingsMenu, setShowSettingsMenu] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  const [vehicleUI, setVehicleUI] = useState("advanced")
  const [crosshairSize, setCrosshairSize] = useState(5)
  const [customCrosshairUrl, setCustomCrosshairUrl] = useState("");
  const [active, setActive] = useState(true); 
  const [clickIn, setClickIn] = useState(false);

  const toggle = () => setActive(!active);

  const aspectWidthClassMap = {
    "5:4": "w-very-narrow",
    "4:3": "w-narrow",
    "3:2": "w-slightly-narrow",
    "5:3": "w-medium",
    "16:10": "w-default",
    "16:9": "w-wide",
    "21:9": "w-ultrawide"
  };

  const aspectVehicleClassMap = {
    "5:4": "vehicle-very-narrow",
    "4:3": "vehicle-narrow",
    "3:2": "vehicle-slightly-narrow",
    "5:3": "vehicle-medium",
    "16:10": "vehicle-default",
    "16:9": "vehicle-wide",
    "21:9": "vehicle-ultrawide"
  };

  useEffect(() => {
    const handleMessage = (event) => {
      const data = event.data;

      if (data.action === 'updateHUD') {
        if (typeof data.health === 'number') setHealth(data.health);
        if (typeof data.armor === 'number') setArmor(data.armor);
        if (typeof data.hunger === 'number') setHunger(data.hunger);
        if (typeof data.thirst === 'number') setThirst(data.thirst);
        if (typeof data.playersOnline === 'number') setPlayersOnline(data.playersOnline);
        if (typeof data.playerid === 'number') setPlayerId(data.playerid);
        if (typeof data.bank === 'number') setBank(data.bank);
        if (typeof data.money === 'number') setMoney(data.money);
        if (typeof data.blackMoney === 'number') setBlackMoney(data.blackMoney);
        if (typeof data.job === 'string') setJob(data.job);
        if (typeof data.grade === 'string') setGrade(data.grade);

        if (typeof data.aspectRatio === 'number') {
          setAspectRatio(data.aspectRatio);
          setAspectLabel(getAspectLabel(data.aspectRatio));
        }
      }

      if (data.action === 'talking') {
        setTalking(data.isTalking)
        setIsRadioTalking(data.isRadioTalking)
      }
      if (data.voiceRange !== undefined) {
        setVoiceRange(data.voiceRange)
      }

      if (data.action === 'toggleHUD') {
        setShowInfoBar(prev => !prev);
      }

      if (data.action === 'updateLocation') {
        if (data.direction) setDirection(data.direction);
        if (data.street) setStreet(data.street);
        if (data.zone) setZone(data.zone);
        if (data.gameTime) setTime(data.gameTime);
      }

      if (data.action === 'updateVehicleHUD') {
        setFuelLevel(Math.floor(data.fuelLevel)); 
        setSpeed(Math.floor(data.speed));
        setGear(data.gear);
        setIsInVehicle(data.isInVehicle);
      }    

      if (data.action === "toggleSettingsMenu") {
        setShowSettingsMenu((prev) => !prev);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const toggleClick = () => {
    const newValue = !clickIn;
    setClickIn(newValue);

    fetch(`https://${GetParentResourceName()}/setRadioClicks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ incoming: newValue })
    })
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      const day = now.getDate().toString().padStart(2, '0')
      const month = (now.getMonth() + 1).toString().padStart(2, '0')
      const year = now.getFullYear()
      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      const seconds = now.getSeconds().toString().padStart(2, '0')

      setDateTime(`${day}/${month}/${year} ${hours}:${minutes}:${seconds}`)
    }, 1000)

    const handleLocationUpdate = (event) => {
      const data = event.data
      if (data.action === 'updateLocation') {
        setDirection(data.direction)
        setStreet(data.street)
        setZone(data.zone)
      }
    }

    window.addEventListener('message', handleLocationUpdate)

    return () => {
      clearInterval(interval)
      window.removeEventListener('message', handleLocationUpdate)
    }
  }, [])

  useEffect(() => {
    const handleMessage = (event) => {
      const data = event.data
      if (data.action === 'updateVehicleHUD') {
        if (typeof data.acceleration === 'number') setAcceleration(data.acceleration)
        if (typeof data.isInVehicle === 'boolean') setIsInVehicle(data.isInVehicle)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  const closeSettingsMenu = () => {
    setShowSettingsMenu(false)
    fetch(`https://${GetParentResourceName()}/closeSettingsMenu`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify()
    })
  }

  return (
    <div className="app-container">
      <div className={`hud-wrapper ${aspectWidthClassMap[aspectLabel] || 'w-default'}`}>
        <div className="heart-bar-wrapper">
          <div className="heart-bar" style={{ width: `${health}%` }}></div>
          <svg width={15} className="heart-svg" fill="currentColor" viewBox="0 0 512 512">
            <path d="M47.6 300.4L228.3 469.1c7.5 7 17.4 10.9 27.7 10.9s20.2-3.9 27.7-10.9L464.4 300.4c30.4-28.3 47.6-68 47.6-109.5v-5.8c0-69.9-50.5-129.5-119.4-141C347 36.5 300.6 51.4 268 84L256 96 244 84c-32.6-32.6-79-47.5-124.6-39.9C50.5 55.6 0 115.2 0 185.1v5.8c0 41.5 17.2 81.2 47.6 109.5z" />
          </svg>
        </div>

        <div className='shield-bar-wrapper'>
          <div className='shield-bar' style={{ width: `${armor}%` }}></div>
          <svg width={14} className='shield-svg' fill='currentColor' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'>
            <path d="M256 0c4.6 0 9.2 1 13.4 2.9L457.7 82.8c22 9.3 38.4 31 38.3 57.2c-.5 99.2-41.3 280.7-213.6 363.2c-16.7 8-36.1 8-52.8 0C57.3 420.7 16.5 239.2 16 140c-.1-26.2 16.3-47.9 38.3-57.2L242.7 2.9C246.8 1 251.4 0 256 0zm0 66.8l0 378.1C394 378 431.1 230.1 432 141.4L256 66.8s0 0 0 0z" />
          </svg>
        </div>

        <div className="hunger-bar-wrapper">
          <div className="hunger-bar" style={{ height: `${hunger}%` }}></div>
          <svg width={14} className="hunger-svg" fill="currentColor" viewBox="0 0 512 512">
            <path d="M61.1 224C45 224 32 211 32 194.9c0-1.9 .2-3.7 .6-5.6C37.9 168.3 78.8 32 256 32s218.1 136.3 223.4 157.3c.5 1.9 .6 3.7 .6 5.6c0 16.1-13 29.1-29.1 29.1L61.1 224zM144 128a16 16 0 1 0 -32 0 16 16 0 1 0 32 0zm240 16a16 16 0 1 0 0-32 16 16 0 1 0 0 32zM272 96a16 16 0 1 0 -32 0 16 16 0 1 0 32 0zM16 304c0-26.5 21.5-48 48-48h384c26.5 0 48 21.5 48 48s-21.5 48-48 48H64c-26.5 0-48-21.5-48-48zm16 96c0-8.8 7.2-16 16-16h416c8.8 0 16 7.2 16 16v16c0 35.3-28.7 64-64 64H96c-35.3 0-64-28.7-64-64v-16z" />
          </svg>
        </div>

        <div className="thirst-bar-wrapper">
          <div className="thirst-bar" style={{ height: `${thirst}%` }}></div>
          <svg width={10.5} className="thirst-svg" fill="currentColor" viewBox="0 0 384 512">
            <path d="M192 512C86 512 0 426 0 320C0 228.8 130.2 57.7 166.6 11.7C172.6 4.2 181.5 0 191.1 0h1.8c9.6 0 18.5 4.2 24.5 11.7C253.8 57.7 384 228.8 384 320c0 106-86 192-192 192zM96 336c0-8.8-7.2-16-16-16s-16 7.2-16 16c0 61.9 50.1 112 112 112 8.8 0 16-7.2 16-16s-7.2-16-16-16c-44.2 0-80-35.8-80-80z" />
          </svg>
        </div>

        <div className="talk-bar-wrapper">
          <div className="talk-bar" style={{ backgroundColor: talking ? "rgb(38, 109, 169)" : "rgb(175, 60, 60)" }}></div>
          {talking && isRadioTalking ? (
            <svg
              width={12}
              className="radio-svg"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 384 512"
            >
              <path d="M112 24c0-13.3-10.7-24-24-24S64 10.7 64 24l0 72L48 96C21.5 96 0 117.5 0 144L0 300.1c0 12.7 5.1 24.9 14.1 33.9l3.9 3.9c9 9 14.1 21.2 14.1 33.9L32 464c0 26.5 21.5 48 48 48l224 0c26.5 0 48-21.5 48-48l0-92.1c0-12.7 5.1-24.9 14.1-33.9l3.9-3.9c9-9 14.1-21.2 14.1-33.9L384 144c0-26.5-21.5-48-48-48l-16 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l-32 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l-48 0 0-72zm0 136l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z" />
            </svg>
          ) : (
            <svg
              width={18}
              className="talk-svg"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 640 512"
            >
              <path d="M301.1 34.8C312.6 40 320 51.4 320 64v384c0 12.6-7.4 24-18.9 29.2s-25 3.1-34.4-5.3L131.8 352H64c-35.3 0-64-28.7-64-64v-64c0-35.3 28.7-64 64-64h67.8L266.7 40.1c9.4 8.4 22.9 10.4 34.4-5.3z" />

              {voiceRange >= 1 && (
                <path d="M382.3 184.9c-10.3 8.4-11.8 23.5-3.5 33.8C393.1 227.6 400 241 400 256s-6.9 28.4-17.7 37.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C434.1 312.9 448 286.1 448 256s-13.9-56.9-35.4-74.5c-10.3-8.3-25.4-6.7-33.8 3.4z" />
              )}

              {voiceRange >= 2 && (
                <path d="M419.4 139.9c-10.3 8.4-11.8 23.5-3.5 33.8C475.3 170.7 496 210.9 496 256s-20.7 85.3-53.2 111.8c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5c43.2-35.2 70.9-88.9 70.9-149s-27.7-113.8-70.9-149c-10.3-8.3-25.4-6.7-33.8 3.4z" />
              )}

              {voiceRange >= 3 && (
                <path d="M479.9 65.2c-10.3 8.4-11.8 23.5-3.5 33.8C557.5 113.8 592 180.8 592 256s-34.5 142.2-88.7 186.3c-10.3 8.4-11.8 23.5-3.5 33.8s23.5 11.8 33.8 3.5C598.5 426.8 640 346.2 640 256S598.5 85.2 533.6 32.5c-10.3-8.4-25.4-6.8-33.8 3.5z" />
              )}
            </svg>
          )}
        </div>
      </div>

      <div className="hud-element" id="logo-panel">
        <div className='watermark'>TXZ<span>DEV</span></div>
        <div className="logo-info">
          <span className="datetime">{dateTime}</span>
          <div className="server-info">
            <span className="player-count">{playersOnline} i byen</span>
            <span className="separator">-</span>
            <span className="player-id">Dit ID: {playerId}</span>
          </div>
        </div>
      </div>

      {showInfoBar && (
        <div className="modern-playerinfo-wrapper">
          <div className="modern-money-wrapper">
            <img src={wallet} />
            {(money ?? 0).toLocaleString('da-DK')} kr
          </div>

          <div className="modern-bank-wrapper">
            <img src={creditcard} />
            {(bank ?? 0).toLocaleString('da-DK')} kr
          </div>

          <div className="modern-blackmoney-wrapper">
            <img src={moneybag} />
            {(blackMoney ?? 0).toLocaleString('da-DK')} kr
          </div>

          <div className="modern-job-wrapper">
            <img src={job} />
            {job === "Arbejdsløs" ? job : `${job} - ${grade}`}
          </div>
        </div>
      )}

        {isInVehicle && vehicleUI === "advanced" && (
          <div className={`vehicle-wrapper ${aspectVehicleClassMap[aspectLabel] || 'vehicle-default'}`}>
            <div className="vehicle-line">
              <span className="vehicle-time">{time}</span>

              <div className="vehicle-info">
                <span className="vehicle-speed">
                  {speed}
                  <span className="kmt"> KM/T</span>
                </span>

                <span className="gear">
                  {gear}
                  <span className="gear-label">GEAR</span>
                </span>

                <span className="fuel">
                  {fuelLevel}% <span className="fuel-label">BRÆNDSTOF</span>
                </span>
              </div>
            </div>

            <div className="vehicle-location">
              {direction} | {zone} | {street}
            </div>
          </div>
        )}

        {isInVehicle && vehicleUI === "nopixel" && (
          <div className={`vehicle-wrapper nopixel ${aspectVehicleClassMap[aspectLabel] || 'vehicle-default'}`}>
            <div className="kph-label">KPH</div>

            <div className="vehicle-nopixel-speed">
              {(() => {
                const currentDigits = String(speed).padStart(3, '0').split('');
                const previousDigits = String(prevSpeed).padStart(3, '0').split('');
                let hasIncreased = false;

                return currentDigits.map((digit, i) => {
                  if (!hasIncreased && digit > previousDigits[i]) {
                    hasIncreased = true;
                  }

                  return (
                    <span
                      key={i}
                      style={{ color: hasIncreased ? 'white' : '#9e9e9e' }}
                    >
                      {digit}
                    </span>
                  );
                });
              })()}
            </div>

            <div className="vehicle-nopixel-gear-wrapper">
              <div className="vehicle-nopixel-gear">
                {gear}
                <svg
                  className="vehicle-nopixel-gear-svg"
                  xmlns="http://www.w3.org/2000/svg"
                  width={23}
                  viewBox="0 0 640 512"
                >
                  <path d="M308.5 135.3c7.1-6.3 9.9-16.2 6.2-25c-2.3-5.3-4.8-10.5-7.6-15.5L304 89.4c-3-5-6.3-9.9-9.8-14.6c-5.7-7.6-15.7-10.1-24.7-7.1l-28.2 9.3c-10.7-8.8-23-16-36.2-20.9L199 27.1c-1.9-9.3-9.1-16.7-18.5-17.8C173.9 8.4 167.2 8 160.4 8l-.7 0c-6.8 0-13.5 .4-20.1 1.2c-9.4 1.1-16.6 8.6-18.5 17.8L115 56.1c-13.3 5-25.5 12.1-36.2 20.9L50.5 67.8c-9-3-19-.5-24.7 7.1c-3.5 4.7-6.8 9.6-9.9 14.6l-3 5.3c-2.8 5-5.3 10.2-7.6 15.6c-3.7 8.7-.9 18.6 6.2 25l22.2 19.8C32.6 161.9 32 168.9 32 176s.6 14.1 1.7 20.9L11.5 216.7c-7.1 6.3-9.9 16.2-6.2 25c2.3 5.3 4.8 10.5 7.6 15.6l3 5.2c3 5.1 6.3 9.9 9.9 14.6c5.7 7.6 15.7 10.1 24.7 7.1l28.2-9.3c10.7 8.8 23 16 36.2 20.9l6.1 29.1c1.9 9.3 9.1 16.7 18.5 17.8c6.7 .8 13.5 1.2 20.4 1.2s13.7-.4 20.4-1.2c9.4-1.1 16.6-8.6 18.5-17.8l6.1-29.1c13.3-5 25.5-12.1 36.2-20.9l28.2 9.3c9 3 19 .5 24.7-7.1c3.5-4.7 6.8-9.5 9.8-14.6l3.1-5.4c2.8-5 5.3-10.2 7.6-15.5c3.7-8.7 .9-18.6-6.2-25l-22.2-19.8c1.1-6.8 1.7-13.8 1.7-20.9s-.6-14.1-1.7-20.9l22.2-19.8zM112 176a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zM504.7 500.5c6.3 7.1 16.2 9.9 25 6.2c5.3-2.3 10.5-4.8 15.5-7.6l5.4-3.1c5-3 9.9-6.3 14.6-9.8c7.6-5.7 10.1-15.7 7.1-24.7l-9.3-28.2c8.8-10.7 16-23 20.9-36.2l29.1-6.1c9.3-1.9 16.7-9.1 17.8-18.5c.8-6.7 1.2-13.5 1.2-20.4s-.4-13.7-1.2-20.4c-1.1-9.4-8.6-16.6-17.8-18.5L583.9 307c-5-13.3-12.1-25.5-20.9-36.2l9.3-28.2c3-9 .5-19-7.1-24.7c-4.7-3.5-9.6-6.8-14.6-9.9l-5.3-3c-5-2.8-10.2-5.3-15.6-7.6c-8.7-3.7-18.6-.9-25 6.2l-19.8 22.2c-6.8-1.1-13.8-1.7-20.9-1.7s-14.1 .6-20.9 1.7l-19.8-22.2c-6.3-7.1-16.2-9.9-25-6.2c-5.3 2.3-10.5 4.8-15.6 7.6l-5.2 3c-5.1 3-9.9 6.3-14.6 9.9c-7.6 5.7-10.1 15.7-7.1 24.7l9.3 28.2c-8.8 10.7-16 23-20.9 36.2L315.1 313c-9.3 1.9-16.7 9.1-17.8 18.5c-.8 6.7-1.2 13.5-1.2 20.4s.4 13.7 1.2 20.4c1.1 9.4 8.6 16.6 17.8 18.5l29.1 6.1c5 13.3 12.1 25.5 20.9 36.2l-9.3 28.2c-3 9-.5 19 7.1 24.7c4.7 3.5 9.5 6.8 14.6 9.8l5.4 3.1c5 2.8 10.2 5.3 15.5 7.6c8.7 3.7 18.6 .9 25-6.2l19.8-22.2c6.8 1.1 13.8 1.7 20.9 1.7s14.1-.6 20.9-1.7l19.8 22.2zM464 304a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>
                </svg>
              </div>
            </div>

            <svg className="vehicle-nopixel-fuel-svg" xmlns="http://www.w3.org/2000/svg" width={20} fill="currentColor" viewBox="0 0 512 512">
              <path d="M32 64C32 28.7 60.7 0 96 0L256 0c35.3 0 64 28.7 64 64l0 192 8 0c48.6 0 88 39.4 88 88l0 32c0 13.3 10.7 24 24 24s24-10.7 24-24l0-154c-27.6-7.1-48-32.2-48-62l0-64L384 64c-8.8-8.8-8.8-23.2 0-32s23.2-8.8 32 0l77.3 77.3c12 12 18.7 28.3 18.7 45.3l0 13.5 0 24 0 32 0 152c0 39.8-32.2 72-72 72s-72-32.2-72-72l0-32c0-22.1-17.9-40-40-40l-8 0 0 144c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 512c-17.7 0-32-14.3-32-32s14.3-32 32-32L32 64zM96 80l0 96c0 8.8 7.2 16 16 16l128 0c8.8 0 16-7.2 16-16l0-96c0-8.8-7.2-16-16-16L112 64c-8.8 0-16 7.2-16 16z"/>
            </svg>
            <div className="vehicle-nopixel-fuel-wrapper">
              <div
                className="vehicle-nopixel-fuel-wrapper-over"
                style={{ height: `${fuelLevel}%`, background: 'white' }}
              ></div>
            </div>

            <div className="vehicle-nopixel-line">
              {[...Array(maxSpeedBars)].map((_, i) => {
                const isActive = i < activeBars;
                const isRedZone = i >= maxSpeedBars - 4;
                const color = isActive
                  ? isRedZone
                    ? '#c82828'
                    : '#256dad'
                  : '#464646';

                return (
                  <div
                    key={i}
                    className="vehicle-nopixel-speedline"
                    style={{ backgroundColor: color }}
                  ></div>
                );
              })}
            </div>

            <div className="vehicle-nopixel-location">
              {direction} | {zone} | {street}
            </div>
          </div>
        )}

        {showSettingsMenu && (
          <div className="settings-overlay">
            <div className="settings-container">
              <div className="settings-header">
                <div className="header-content">
                  <div className="header-icon">
                    <svg width="36" fill="currentColor" viewBox="0 0 640 512">
                      <path d="M308.5 135.3c7.1-6.3 9.9-16.2 6.2-25c-2.3-5.3-4.8-10.5-7.6-15.5L304 89.4c-3-5-6.3-9.9-9.8-14.6c-5.7-7.6-15.7-10.1-24.7-7.1l-28.2 9.3c-10.7-8.8-23-16-36.2-20.9L199 27.1c-1.9-9.3-9.1-16.7-18.5-17.8C173.9 8.4 167.2 8 160.4 8l-.7 0c-6.8 0-13.5 .4-20.1 1.2c-9.4 1.1-16.6 8.6-18.5 17.8L115 56.1c-13.3 5-25.5 12.1-36.2 20.9L50.5 67.8c-9-3-19-.5-24.7 7.1c-3.5 4.7-6.8 9.6-9.9 14.6l-3 5.3c-2.8 5-5.3 10.2-7.6 15.6c-3.7 8.7-.9 18.6 6.2 25l22.2 19.8C32.6 161.9 32 168.9 32 176s.6 14.1 1.7 20.9L11.5 216.7c-7.1 6.3-9.9 16.2-6.2 25c2.3 5.3 4.8 10.5 7.6 15.6l3 5.2c3 5.1 6.3 9.9 9.9 14.6c5.7 7.6 15.7 10.1 24.7 7.1l28.2-9.3c10.7 8.8 23 16 36.2 20.9l6.1 29.1c1.9 9.3 9.1 16.7 18.5 17.8c6.7 .8 13.5 1.2 20.4 1.2s13.7-.4 20.4-1.2c9.4-1.1 16.6-8.6 18.5-17.8l6.1-29.1c13.3-5 25.5-12.1 36.2-20.9l28.2 9.3c9 3 19 .5 24.7-7.1c3.5-4.7 6.8-9.5 9.8-14.6l3.1-5.4c2.8-5 5.3-10.2 7.6-15.5c3.7-8.7 .9-18.6-6.2-25l-22.2-19.8c1.1-6.8 1.7-13.8 1.7-20.9s-.6-14.1-1.7-20.9l22.2-19.8zM112 176a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zM504.7 500.5c6.3 7.1 16.2 9.9 25 6.2c5.3-2.3 10.5-4.8 15.5-7.6l5.4-3.1c5-3 9.9-6.3 14.6-9.8c7.6-5.7 10.1-15.7 7.1-24.7l-9.3-28.2c8.8-10.7 16-23 20.9-36.2l29.1-6.1c9.3-1.9 16.7-9.1 17.8-18.5c.8-6.7 1.2-13.5 1.2-20.4s-.4-13.7-1.2-20.4c-1.1-9.4-8.6-16.6-17.8-18.5L583.9 307c-5-13.3-12.1-25.5-20.9-36.2l9.3-28.2c3-9 .5-19-7.1-24.7c-4.7-3.5-9.6-6.8-14.6-9.9l-5.3-3c-5-2.8-10.2-5.3-15.6-7.6c-8.7-3.7-18.6-.9-25 6.2l-19.8 22.2c-6.8-1.1-13.8-1.7-20.9-1.7s-14.1 .6-20.9 1.7l-19.8-22.2c-6.3-7.1-16.2-9.9-25-6.2c-5.3 2.3-10.5 4.8-15.6 7.6l-5.2 3c-5.1 3-9.9 6.3-14.6 9.9c-7.6 5.7-10.1 15.7-7.1 24.7l9.3 28.2c-8.8 10.7-16 23-20.9 36.2L315.1 313c-9.3 1.9-16.7 9.1-17.8 18.5c-.8 6.7-1.2 13.5-1.2 20.4s.4 13.7 1.2 20.4c1.1 9.4 8.6 16.6 17.8 18.5l29.1 6.1c5 13.3 12.1 25.5 20.9 36.2l-9.3 28.2c-3 9-.5 19 7.1 24.7c4.7 3.5 9.5 6.8 14.6 9.8l5.4 3.1c5 2.8 10.2 5.3 15.5 7.6c8.7 3.7 18.6 .9 25-6.2l19.8-22.2c6.8 1.1 13.8 1.7 20.9 1.7s14.1-.6 20.9-1.7l19.8 22.2zM464 304a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>
                    </svg>
                  </div>
                  <div className="header-text">
                    <h1>Indstillinger</h1>
                    <p>Ændre dine Indstillinger</p>
                  </div>
                </div>
                <button className="save-button" onClick={closeSettingsMenu}>
                  Gem Indstillinger
                </button>
              </div>

              <div className="settings-body">
                <div className="settings-sidebar">
                  <nav className="sidebar-nav">
                    <button
                      className={`nav-item ${activeTab === "general" ? "active" : ""}`}
                      onClick={() => setActiveTab("general")}
                    >
                      <div className="nav-icon">
                        <svg width="50" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
                          <path d="M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512l388.6 0c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304l-91.4 0z"/>
                        </svg>
                      </div>
                      <div className="nav-text">
                        <div className="nav-label">Generel</div>
                        <div className="nav-description">Indstillinger</div>
                      </div>
                      <div className={`under-itembox ${activeTab ? 'active' : ''}`} />
                    </button>

                    <button
                      className={`nav-item ${activeTab === "radio" ? "active" : ""}`}
                      onClick={() => setActiveTab("radio")}
                    >
                      <div className="nav-icon">
                        <svg width="45" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
                          <path d="M112 24c0-13.3-10.7-24-24-24S64 10.7 64 24l0 72L48 96C21.5 96 0 117.5 0 144L0 300.1c0 12.7 5.1 24.9 14.1 33.9l3.9 3.9c9 9 14.1 21.2 14.1 33.9L32 464c0 26.5 21.5 48 48 48l224 0c26.5 0 48-21.5 48-48l0-92.1c0-12.7 5.1-24.9 14.1-33.9l3.9-3.9c9-9 14.1-21.2 14.1-33.9L384 144c0-26.5-21.5-48-48-48l-16 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l-32 0c0-17.7-14.3-32-32-32s-32 14.3-32 32l-48 0 0-72zm0 136l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64l160 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-160 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z"/>
                        </svg>
                      </div>
                      <div className="nav-text">
                        <div className="nav-label">Radio</div>
                        <div className="nav-description">Indstillinger</div>
                      </div>
                      <div className={`under-itembox ${activeTab ? 'active' : ''}`} />
                    </button>

                    <button
                      className={`nav-item ${activeTab === "crosshair" ? "active" : ""}`}
                      onClick={() => setActiveTab("crosshair")}
                    >
                      <div className="nav-icon">
                        <svg width="55" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                          <path d="M256 0c17.7 0 32 14.3 32 32l0 10.4c93.7 13.9 167.7 88 181.6 181.6l10.4 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-10.4 0c-13.9 93.7-88 167.7-181.6 181.6l0 10.4c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-10.4C130.3 455.7 56.3 381.7 42.4 288L32 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l10.4 0C56.3 130.3 130.3 56.3 224 42.4L224 32c0-17.7 14.3-32 32-32zM107.4 288c12.5 58.3 58.4 104.1 116.6 116.6l0-20.6c0-17.7 14.3-32 32-32s32 14.3 32 32l0 20.6c58.3-12.5 104.1-58.4 116.6-116.6L384 288c-17.7 0-32-14.3-32-32s14.3-32 32-32l20.6 0C392.1 165.7 346.3 119.9 288 107.4l0 20.6c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-20.6C165.7 119.9 119.9 165.7 107.4 224l20.6 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-20.6 0zM256 224a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"/>
                        </svg>
                      </div>
                      <div className="nav-text">
                        <div className="nav-label">Crosshair</div>
                        <div className="nav-description">Indstillinger</div>
                      </div>
                      <div className={`under-itembox ${activeTab ? 'active' : ''}`} />
                    </button>
                  </nav>
                </div>

                <div className="settings-content">
                  {activeTab === "general" && (
                    <div className="tab-content">
                      <div className="setting-group">
                        <div className='settings-bg'>
                          <div className='settings-labels'>
                            <label className="setting-label">Køretøjs UI Type</label>
                            <p className="setting-description">UI til dit køretøj</p>
                          </div>
                          <select className="select-input" value={vehicleUI} onChange={(e) => setVehicleUI(e.target.value)}>
                            <option value="advanced">Legacy</option>
                            <option value="nopixel">NoPixel</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "radio" && (
                    <div className="tab-content">
                      <div className="setting-group">

                        <div className='settings-bg'>
                          <div className='settings-labels'>
                            <label className="setting-label">Radio Clicks</label>
                            <p className="setting-description">Skal du kunne høre kliks på radioen?</p>
                          </div>
                          <button onClick={toggleClick} className={`toggle-button ${clickIn ? 'active' : ''}`}>
                            <div className={`button-box ${clickIn ? 'moved' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "crosshair" && (
                    <div>
                      <div className="setting-group-crosshair">
                        <input
                          type="text"
                          value={customCrosshairUrl}
                          onChange={(e) => setCustomCrosshairUrl(e.target.value)}
                          className="text-input"
                          placeholder="Indsæt billedlink her..."
                        />

                        <div className="slider-wrapper">
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={crosshairSize}
                            onChange={(e) => setCrosshairSize(Number(e.target.value))}
                            className="slider-input"
                          />
                          <span className="slider-value">{crosshairSize}%</span>
                        </div>
                      </div>
                      <div className='crosshairs-wrapper'>
                        {crosshairs.map((img, index) => (
                          <div
                            key={index}
                            className='crosshair-box'
                            onClick={() => setCustomCrosshairUrl(img)}
                            style={{ cursor: 'pointer', border: img === customCrosshairUrl ? '2px solid red' : 'none' }}
                          >
                            <img src={img} alt={`Crosshair ${index + 1}`} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {customCrosshairUrl && (
          <img
            src={customCrosshairUrl}
            alt="Custom Crosshair"
            className="custom-crosshair"
            style={{
              width: `${crosshairSize * 20}px`,
              height: `${crosshairSize * 20}px`,
            }}
          />
        )}
      </div>
  );
}

export default App;