define([
    'jquery',
    'opflow/model/opflowxhr'
], function (
    $,
    opflowXhr
) {

    // Private members
    function debrief() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Debrief object.
         * @return Card
         */
        new: function () {
            return debrief();
        },

        /**
         * Load data necessary for debrief workflow
         */
        getDebriefPhrases: function (flowId, successCallback) {
            opflowXhr.get(
                '/api/surgery/debriefScreen',
                {
                    flowId: flowId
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
        updateDebrief: function (surgeryId, flowId, caseNotes, revisedPhrases, successCallback) {
            opflowXhr.post(
                '/api/surgery/debrief?' + $.param(
                    {
                        surgeryId: surgeryId,
                        flowId: flowId
                    }
                ),
                {
                    CaseNotes: caseNotes,
                    SelectedPhrases: revisedPhrases
                },
                successCallback
            );
        }
    };
});


