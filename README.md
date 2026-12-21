<p align="center"><a href="https://ptprashanttripathi.github.io/linkpe"><img alt="linkpe app" src="https://raw.githubusercontent.com/PtPrashantTripathi/linkpe/main/img/logo.png" width="300vw"/></a></p>
<p align="center">
 <a href="https://github.com/PtPrashantTripathi"><img alt="Devloper" src="https://img.shields.io/badge/Devloper-Pt.%20Prashant%20Tripathi-Success.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/releases"><img alt="GitHub release" src="https://img.shields.io/github/release/PtPrashantTripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/releases"><img alt="GitHub Release Date" src="https://img.shields.io/github/release-date/PtPrashantTripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/LICENSE"><img alt="License" src="https://img.shields.io/github/license/PtPrashantTripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/commits"><img alt="GitHub last commit" src="https://img.shields.io/github/last-commit/PtPrashantTripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://ptprashanttripathi.github.io/linkpe"><img alt="Website Status" src="https://img.shields.io/website/http/ptprashanttripathi.github.io/linkpe.svg?down_message=Down&up_message=Online&style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/stargazers"><img alt="stars-shield" src="https://img.shields.io/github/stars/ptprashanttripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/network/members"><img alt="forks-shield" src="https://img.shields.io/github/forks/ptprashanttripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/issues"><img alt="issues-shield" src="https://img.shields.io/github/issues/ptprashanttripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/graphs/contributors"><img alt="contributors-shield" src="https://img.shields.io/github/contributors/ptprashanttripathi/linkpe.svg?style=flat-square"/></a>
 <a href="https://github.com/PtPrashantTripathi/linkpe/graphs/traffic"><img alt="Total-Downlode" src="https://img.shields.io/github/downloads/PtPrashantTripathi/linkpe/total.svg?style=flat-square"/></a>
</p>
<p align="center">
 <a href="https://ptprashanttripathi.github.io/linkpe">View Demo</a>·
 <a href="https://github.com/PtPrashantTripathi/linkpe/issues/new/choose">Report Bug</a>·
 <a href="https://github.com/PtPrashantTripathi/linkpe/issues/new/choose">Request Feature</a>
</p>
<p align="center">
 <i>Loved the tool? Please consider <a href="https://paypal.me/ptprashanttripathi/100">donating</a> 💸 to help it improve!</i><br>
 <a href="https://paypal.me/PtPrashantTripathi"><img height='23' src="https://img.shields.io/badge/support-PayPal-blue?logo=PayPal&style=flat-square&label=Donate" alt="Donate"/></a>
 <a href='https://ko-fi.com/ptprashanttripathi' target='_blank'><img height='23' width="100" src='https://cdn.ko-fi.com/cdn/kofi3.png?v=2' alt='Buy Coffee for ptprashanttripathi' /></a>
 <a href="https://www.buymeacoffee.com/ptprashant09" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/default-orange.png" alt="Buy Me A Coffee" height="23" width="100" style="border-radius:1px" /></a>
 <a href="https://ptprashanttripathi.github.io/linkpe?pa=pt1998@ybl&pn=Pt.+Prashant+Tripati" target="_blank"><img src="https://raw.githubusercontent.com/PtPrashantTripathi/linkpe/main/img/linkpebadge.svg" alt="Support Via UPI" height="23" style="border-radius:1px" /></a>
</p>

## About

> This a Android app for The Astrological services based upon the "Indian
> Astrology aka Vedic Astrology or Jyotish", this android app help user to get
> answers for Problem of his or her life with astrology. It also provide
> solution of problem from your Bhagyank(Lucky Number). It is Simple but
> Effective android app. I am not responsible in any way for any adverse
> consequences. Because Astrology has its limitations.

## 📜 License and Attribution

This project uses external datasets and libraries under their respective open
licenses. Below are the attributions and licensing details.

### 🌍 Geo Graphical Data Attribution

This project includes geographical data files sourced from the
[GeoNames](https://www.geonames.org/) project located at:

- `tools/geonames/`

These datasets are licensed under the
**[Creative Commons Attribution 4.0 License](https://creativecommons.org/licenses/by/4.0/)**.

> As required by the license, we gratefully acknowledge the GeoNames project as
> the source of this data.

### 🌌 Swiss Ephemeris License Notice

This project uses the **Swiss Ephemeris** (compiled to WebAssembly) for
astronomical calculations. The source C code for Swiss Ephemeris is located at:

- `src/services/swisseph-wasm/swisseph-lib/`

Swiss Ephemeris is developed and maintained by **Astrodienst AG** and is made
available under a **dual licensing model**:

- [GNU Affero General Public License (AGPL) v3](https://www.gnu.org/licenses/agpl-3.0.html),
  or
- [Swiss Ephemeris Professional License](https://www.astro.com/swisseph/)

This project adopts the **AGPL v3 license** as permitted by the terms of use.

> Swiss Ephemeris © 1997–2021 Astrodienst AG, Switzerland. Authors: **Dieter
> Koch** and **Alois Treindl**. All rights reserved by Astrodienst AG.

Per license requirements:

- The Swiss Ephemeris is used with no warranty of any kind.
- This notice and all copyright statements are preserved.
- The names of the authors or Astrodienst may not be used to promote this
  project.

## Local development

After cloning, initialize the JavaScript submodules and start the app.

```sh
git submodule update --init --recursive
pnpm install --frozen-lockfile
pnpm dev
```

## 🍰 Contributing

Please contribute using
[GitHub Flow](https://guides.github.com/introduction/flow). Create a branch, add
commits, and
[open a pull request](https://github.com/ptprashanttripathi/linkpe/compare).

Please read [`CONTRIBUTING`](CONTRIBUTING.md) for details on our
[`CODE OF CONDUCT`](CODE_OF_CONDUCT.md), and the process for submitting pull
requests to us.

## 💻 Built with

- [Bootstrap](https://www.getbootstrap.com/)
- [NODE.js](https://www.axios.com)
- [qrious](https://jquery.com/)

## 🙏 Support

<p align="left">
<a href="https://www.paypal.me/ptprashanttripathi"><img src="https://ionicabizau.github.io/badges/paypal.svg" alt="sponsor github profile"/>
</a>
<a href="https://ptprashanttripathi.github.io/linkpe?pa=pt1998@ybl&pn=PtPrashantTripathi">
<img src="https://raw.githubusercontent.com/PtPrashantTripathi/linkpe/main/img/linkpebadge.svg" alt=""/>
</a>
</p>
<p align="left">
  <a href='https://ko-fi.com/ptprashanttripathi' target='_blank'><img height='23' width="100" src='https://cdn.ko-fi.com/cdn/kofi3.png?v=2' alt='Buy Coffee for ptprashanttripathi' />
  </a>
  <a href="https://www.buymeacoffee.com/ptprashant09" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/default-orange.png" alt="Buy Me A Coffee" height="23" width="100" style="border-radius:2px" />
</p>

## Contributors ✨

<table>
 <tr>
  <th align="center">
    <a href="https://github.com/ptprashanttripathi">
     <sub><b>Pt. Prashant Tripathi</b></sub>
    </a>
  </th>
   </tr>
  <tr>
  <td align="center">
   <a href="https://github.com/ptprashanttripathi">
    <img src="https://avatars2.githubusercontent.com/u/26687933?s=200&v=4" width="100px;" alt=""/>
   </a>
  </td>
 </tr>
</table>

## Questions and Feedback

**Please contact me using one of the following:**

[![https://twitter.com/ptprashant09](https://img.shields.io/badge/twitter-%231DA1F2.svg?&style=for-the-badge&logo=twitter&logoColor=white)](https://twitter.com/ptprashant09)
[![https://www.linkedin.com/in/ptprashanttripathi](https://img.shields.io/badge/linkedin-%230077B5.svg?&style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ptprashanttripathi/)
[![https://www.instagram.com/ptprashanttripathi](https://img.shields.io/badge/instagram-%23E4405F.svg?&style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/ptprashanttripathi/)
[![https://t.me/ptprashanttripathi](https://img.shields.io/badge/telegram-%233498DB.svg?&style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/ptprashanttripathi/)
[![https://www.facebook.com/ptprashanttripathi](https://img.shields.io/badge/facebook-%231877F2.svg?&style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/ptprashanttripathi)
[![https://dev.to/ptprashanttripathi](https://img.shields.io/badge/DEV.TO-%230A0A0A.svg?&style=for-the-badge&logo=dev-dot-to&logoColor=white)](https://dev.to/ptprashanttripathi)

<p align="center">  
<hr>Developed with ❤️ in India 🇮🇳
</p>
