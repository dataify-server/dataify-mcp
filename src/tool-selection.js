const GROUP_TOOLS = {
  user_info: [
    "query_user_api_keys",
    "query_user_balance",
    "query_user_info",
    "query_user_usage",
  ],
  web_unlocker: [
    "request_web_unlocker",
    "web_unlock_statistics",
    "web_unlock_task",
  ],
  google_serp: [
    "google_ai_mode",
    "google_finance",
    "google_flights",
    "google_hotels",
    "google_images",
    "google_jobs",
    "google_lens",
    "google_local",
    "google_maps",
    "google_news",
    "google_patents",
    "google_play",
    "google_scholar",
    "google_search",
    "google_shopping",
    "google_trends",
    "google_videos",
  ],
  yandex_serp: ["yandex_search"],
  duckduckgo_serp: ["duckduckgo_search"],
  bing_serp: [
    "bing_images",
    "bing_maps",
    "bing_news",
    "bing_search",
    "bing_shopping",
    "bing_videos",
  ],
  amazon: [
    "amazon_comment",
    "amazon_global_product",
    "amazon_product",
    "amazon_product_list",
    "amazon_seller",
  ],
  youtube: [
    "youtube_audio",
    "youtube_comment",
    "youtube_product",
    "youtube_profiles",
    "youtube_transcript",
    "youtube_video",
    "youtube_video_post",
  ],
  facebook: [
    "facebook_comment",
    "facebook_event",
    "facebook_post",
    "facebook_profile",
  ],
  instagram: [
    "instagram_comment",
    "instagram_profiles",
    "instagram_reel",
  ],
  reddit: [
    "reddit_comment",
    "reddit_posts",
  ],
  walmart: ["walmart_product"],
  google: [
    "google_map_comment",
    "google_map_details",
    "google_shopping_info",
  ],
  booking: ["booking_hotellist"],
  indeed: [
    "indeed_companies_info",
    "indeed_job_listings",
  ],
  airbnb: ["airbnb_product"],
  google_play_store: [
    "google_play_store_information",
    "google_play_store_reviews",
  ],
  github: ["github_repository"],
  tiktok: [
    "tiktok_comment",
    "tiktok_posts",
    "tiktok_profiles",
    "tiktok_shop",
  ],
  linkedin: [
    "linkedin_company_information",
    "linkedin_job_listings_information",
  ],
  glassdoor: [
    "glassdoor_company",
    "glassdoor_joblistings",
  ],
  twitter: [
    "twitter_post",
    "twitter_profile",
  ],
  crunchbase: ["crunchbase_company"],
  zillow: ["zillow_product"],
  ebay: ["ebay_info"],
  system: [
    "scraper_serp_products",
    "scraper_serp_statistics",
    "scraper_serp_tools",
    "scraper_task_list",
  ],
};

export const toolGroups = Object.freeze(GROUP_TOOLS);

export function selectTools(toolDefinitions, env = process.env) {
  const selectedNames = getSelectedToolNames(env);
  if (selectedNames.size === 0) {
    return toolDefinitions;
  }

  return toolDefinitions.filter((tool) => selectedNames.has(tool.name));
}

export function getSelectedToolNames(env = process.env) {
  const selectedNames = new Set();

  for (const groupName of parseList(env.GROUPS ?? env.DATAIFY_GROUPS)) {
    const names = GROUP_TOOLS[groupName];
    if (!names) {
      throw new Error(`Unknown Dataify MCP group: ${groupName}`);
    }
    for (const name of names) {
      selectedNames.add(name);
    }
  }

  for (const name of parseList(env.TOOLS ?? env.DATAIFY_TOOLS)) {
    selectedNames.add(name);
  }

  return selectedNames;
}

function parseList(value) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
