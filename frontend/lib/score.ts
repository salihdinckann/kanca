// Texts for the "how the risk score is calculated" section.
// The numbers mirror backend/app/main.py (analyze, _path_boost, _age_adjustment,
// IMPERSONATION_BOOST, THEME_BOOST, DYNAMIC_DNS_BOOST, _verdict); change both together.

import type { Lang } from "./i18n";

type Row = [points: string, text: string];

export const SCORE_TEXT: Record<
  Lang,
  {
    kicker: string;
    title: string;
    intro: string;
    notPercentTitle: string;
    notPercentBody: string;
    bands: [label: string, range: string][];
    fixedTitle: string;
    fixedNote: string;
    fixed: Row[];
    sumTitle: string;
    sumNote: string;
    groups: { title: string; rows: Row[]; note?: string }[];
    ruleTitle: string;
    ruleBody: string;
  }
> = {
  tr: {
    kicker: "Risk skoru",
    title: "Skor nasıl hesaplanır?",
    intro:
      "Her tarama 0 ile 100 arasında bir risk skoruyla biter. Skor ya güvenilir bir kaynaktan doğrudan gelir ya da linkte bulunan işaretlerin puanları toplanarak hesaplanır.",
    notPercentTitle: "Bu bir yüzde değil",
    notPercentBody:
      "96 skoru \"yüzde 96 ihtimalle oltalama\" demek değildir. Skor, bulunan işaretlerin ağırlıkları toplanarak çıkan bir puandır: yükseldikçe linkte daha çok ve daha güçlü uyarı işareti var demektir. Sonucu belirleyen, skorun hangi aralığa düştüğüdür.",
    bands: [
      ["Güvenli", "0–39"],
      ["Şüpheli", "40–69"],
      ["Tehlikeli", "70–100"],
    ],
    fixedTitle: "Sabit skorlar",
    fixedNote: "Bu durumlardan biri varsa hesap yapılmaz, skor doğrudan verilir.",
    fixed: [
      ["100", "Google Safe Browsing bu linki zararlı olarak biliyor."],
      ["98", "Alan adı USOM'un ya da OpenPhish'in oltalama listesinde."],
      ["2", "Bilinen bir site ya da dünyanın en çok ziyaret edilen 10.000 sitesinden biri."],
    ],
    sumTitle: "Toplanan puanlar",
    sumNote: "Diğer linklerde modelin başlangıç puanına aşağıdaki puanlar eklenir. Toplam 0 ile 100 arasında tutulur.",
    groups: [
      {
        title: "Başlangıç",
        rows: [["0–100", "Makine öğrenmesi modelinin yalnızca alan adına bakarak verdiği puan."]],
      },
      {
        title: "Linkin geri kalanı",
        rows: [
          ["+25", "Adreste @ hilesi"],
          ["+15", "Başka bir adrese yönlendirme (//)"],
          ["+15", "Alt alan adında ya da yolda marka adı"],
          ["+10", "Her yem kelime (giris, odeme, dogrula, login…), en fazla 2 tane"],
          ["+10", "HTTPS yok"],
        ],
      },
      {
        title: "Alan adının yaşı",
        rows: [
          ["+35", "30 günden yeni"],
          ["+15", "6 aydan yeni"],
          ["−15", "2 yıldan eski"],
        ],
      },
      {
        title: "Marka taklidi",
        rows: [
          ["+55", "Benzer harflerle taklit (garantı.com)"],
          ["+50", "Harf hatası (trendyoll.xin)"],
          ["+40", "Marka adı başka bir uzantıda (garanti.xyz)"],
          ["+35", "Marka adı yem kelimelerle birleşik (garanti-odeme-portali.cloud)"],
          ["+25", "Marka adı alt alan adında"],
          ["+15", "Marka adı daha uzun bir alan adının içinde"],
        ],
        note: "Yalnızca en güçlü taklit türü sayılır.",
      },
      {
        title: "Alan adının konusu",
        rows: [
          ["+25", "USOM'da sık görülen dolandırıcılık teması: araç kiralama, devlet kurumu, yatırım, sipariş/çiçek, kampanya, başvuru/randevu"],
          ["+25", "Ücretsiz dinamik DNS ya da tünel servisi (duckdns.org, dpdns.org…)"],
        ],
      },
    ],
    ruleTitle: "Güvenlik kuralı",
    ruleBody:
      "Somut bir neden bulunamazsa ve yalnızca model şüpheleniyorsa skor en fazla 65 olur. Kanca, gösterebileceği bir neden olmadan hiçbir linke \"tehlikeli\" demez. Ücretsiz dinamik DNS adresi burada somut bir neden sayılır.",
  },
  en: {
    kicker: "Risk score",
    title: "How is the score calculated?",
    intro:
      "Every scan ends with a risk score from 0 to 100. The score either comes straight from a trusted source or is added up from the points of the signs found in the link.",
    notPercentTitle: "It is not a percentage",
    notPercentBody:
      "A score of 96 does not mean \"96% likely to be phishing\". It is a sum of weighted warning signs: the higher it is, the more and the stronger the signs in the link. What decides the verdict is which range the score falls into.",
    bands: [
      ["Safe", "0–39"],
      ["Suspicious", "40–69"],
      ["Dangerous", "70–100"],
    ],
    fixedTitle: "Fixed scores",
    fixedNote: "If one of these applies, nothing is added up; the score is set directly.",
    fixed: [
      ["100", "Google Safe Browsing knows the link as harmful."],
      ["98", "The domain is on USOM's or OpenPhish's phishing list."],
      ["2", "A known site, or one of the 10,000 most visited sites in the world."],
    ],
    sumTitle: "Points added up",
    sumNote: "For every other link, the points below are added to the model's starting score. The total is kept between 0 and 100.",
    groups: [
      {
        title: "Starting point",
        rows: [["0–100", "The machine learning model's score, based on the domain alone."]],
      },
      {
        title: "Rest of the link",
        rows: [
          ["+25", "An @ trick in the address"],
          ["+15", "A redirect to another address (//)"],
          ["+15", "A brand name in the subdomain or path"],
          ["+10", "Each bait word (login, verify, payment…), up to 2"],
          ["+10", "No HTTPS"],
        ],
      },
      {
        title: "Domain age",
        rows: [
          ["+35", "Newer than 30 days"],
          ["+15", "Newer than 6 months"],
          ["−15", "Older than 2 years"],
        ],
      },
      {
        title: "Brand impersonation",
        rows: [
          ["+55", "Look-alike letters (garantı.com)"],
          ["+50", "A misspelling (trendyoll.xin)"],
          ["+40", "The brand name on another ending (garanti.xyz)"],
          ["+35", "The brand glued to bait words (garanti-odeme-portali.cloud)"],
          ["+25", "The brand name in the subdomain"],
          ["+15", "The brand name inside a longer domain"],
        ],
        note: "Only the strongest kind of impersonation counts.",
      },
      {
        title: "What the domain is about",
        rows: [
          ["+25", "A scam theme common on USOM's list: car rental, state office, investing, orders/flowers, giveaways, applications/appointments"],
          ["+25", "A free dynamic DNS or tunnel service (duckdns.org, dpdns.org…)"],
        ],
      },
    ],
    ruleTitle: "Safety rule",
    ruleBody:
      "If no concrete reason is found and only the model is suspicious, the score is capped at 65. Kanca never calls a link \"dangerous\" without a reason it can show. A free dynamic DNS address counts as a concrete reason here.",
  },
};
