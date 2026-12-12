class OptionHandler
{
    static async enable() {
        const lang = Utils.getLang();

        // common
        await this.#enableIfOn('common_compact', () => {
            My.compact();
            Profile.compact();
            ProfileCalendar.compact();
            ProfileEdit.compact();
            ProfileFriends.compact();
            ProfileName.compact();
            ViewShow.compact();
        });
        await this.#enableIfOn('common_classic_status_label', () => Common.classicStatusLabel());

        // profile
        await this.#enableIfOn('profile_stats', () => ProfileName.stats(lang));
        await this.#enableIfOn('profile_expand_show_lists', () => {
            ProfileName.expandShowLists();
            ProfileCalendar.expandShowLists();
        });
        await this.#enableIfOn('profile_news_hide', () => {
            ProfileName.hideNewsBlock();
            ProfileCalendar.hideNewsBlock();
        });
        await this.#enableIfOn('profile_recommendations_hide', () => ProfileName.hideRecommendationsBlock());
        await this.#enableIfOn('profile_expand_newsfeed', () => ProfileName.expandNewsfeed());

        // view
        await this.#enableIfOn('view_navigation_hide', () => ViewShow.hideNavigation());
        await this.#enableIfOn('view_poster_info_compact', () => {
            ViewEpisode.compactPosterAndInfo();
            ViewShow.compactPosterAndInfo();
            ViewRating.compactPosterAndInfo();
        });
        await this.#enableIfOn('view_report_hide', () => {
            ViewEpisode.hideReport();
            ViewShow.hideReport();
        });
        await this.#enableIfOn('view_watch_also_hide', () => ViewShow.hideWatchAlso());
        await this.#enableIfOn('view_emoji_hide', () => {
            ViewShow.hideEmoji();
            ViewRating.hideEmoji();
        });
        await this.#enableIfOn('view_note_share_hide', () => {
            ViewEpisode.hideNoteShare();
            ViewShow.hideNoteShare();
        });
        await this.#enableIfOn('view_expand_seasons', () => ViewShow.expandSeasons());
        const hideNavigation = await this.#isOptionOn('view_navigation_hide');
        await this.#enableIfOn('view_collections_hide', () => ViewShow.hideCollections(hideNavigation));
        await this.#enableIfOn('view_similar_hide', () => ViewShow.hideSimilar(hideNavigation));
        await this.#enableIfOn('view_reviews_hide', () => ViewShow.hideReviews(hideNavigation));
        await this.#enableIfOn('view_best_comments_hide', () => {
            ViewShow.hideBestComments(hideNavigation);
            ViewRating.hideBestComments();
        });
        await this.#enableIfOn('view_rating_accurate', async() => {
            const enableBars = await this.#isOptionOn('view_rating_bars');
            const enableBarsSpecials = await this.#isOptionOn('view_rating_bars_specials');
            ViewRating.makeRatingAccurate(enableBars, enableBarsSpecials, lang);
        });
    }

    static async #enableIfOn(storageKey, callbackFunc) {
        if (await this.#isOptionOn(storageKey)) {
            callbackFunc();
        }
    }

    static async #isOptionOn(storageKey) {
        let isOptionOn = await this.#getStorageValue(storageKey);
        return (isOptionOn === undefined) ? this.#getOptionDefaultValue(storageKey, optionList) : isOptionOn;
    }

    static async #getStorageValue(storageKey) {
        return await CrossBrowser.getStorageData(storageKey);
    }

    static #getOptionDefaultValue(id, options) {
        for (const option of options) {
            if (option.id === id) {
                return (option.hasOwnProperty('default')) ? option.default : null;
            }

            if (option.hasOwnProperty('children')) {
                const defaultValue = this.#getOptionDefaultValue(id, option.children);
                if (defaultValue !== undefined) {
                    return defaultValue;
                }
            }
        }
    }
}
