define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function surgery() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Surgery object.
         * @return Card
         */
        new: function () {
            return surgery();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {

        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function (id, successCallback) {
            opflowXhr.get(
                '/api/Surgery',
                {
                    surgeryId: id
                },
                successCallback
            );
        },

        /**
         * Pass a list of surgery delay reasons to the success callback
         * @param successCallback
         */
        findSurgeryDelayReasons: function (successCallback) {
            opflowXhr.get(
                '/api/surgery/delayReasons',
                {
                },
                successCallback
            );
        },

        /**
         * Load data necessary for debrief workflow
         */
        getDebriefPhrases: function (flowId, surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/debriefScreen',
                {
                    flowId: flowId,
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Advance to next step
         */
        startSurgery: function (surgeryId, successCallback) {
            opflowXhr.post(
                '/api/surgery/start?' + $.param(
                    {
                        surgeryId: surgeryId
                    }
                ),
                {},
                successCallback
            );
        },

        /**
         * Advance to next step
         */
        moveNextStep: function (surgeryId, successCallback) {
            opflowXhr.post(
                '/api/surgery/nextStep?' + $.param(
                    {
                        surgeryId: surgeryId
                    }
                ),
                {},
                successCallback
            );
        },

        /**
         * Advance to next step
         */
        toggleDelay: function (surgeryId, startTime, endTime, delayReasonId, successCallback) {
            opflowXhr.post(
                '/api/surgery/toggleDelay?' + $.param(
                    {
                        surgeryId: surgeryId
                    }
                ),
                {
                    StartTime: startTime,
                    EndTime: endTime,
                    DelayReasonID: delayReasonId
                },
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        newSmartPhrase: function (category, phrase, successCallback) {
            opflowXhr.post(
                '/api/surgery/smartPhrase?' + $.param(
                    {
                    }
                ),
                {
                    Category: category,
                    Phrase: phrase
                },
                successCallback
            );
        },

        /**
         * Create new flow feedback
         */
        newActionItem: function (flowId, feedback, successCallback) {
            opflowXhr.post(
                '/api/surgery/flowFeedback?' + $.param(
                    {
                        flowId: flowId
                    }
                ),
                {
                    Feedback: feedback
                },
                successCallback
            );
        },

        /**
         * Post revisions to debrief
         */
        updateDebrief: function (flowId, surgeryId, revisedPhrases, successCallback) {
            opflowXhr.post(
                '/api/surgery/debrief?' + $.param(
                    {
                        flowId: flowId,
                        surgeryId: surgeryId
                    }
                ),
                {
                    SelectedPhrases: revisedPhrases
                },
                successCallback
            );
        }
    };
});
