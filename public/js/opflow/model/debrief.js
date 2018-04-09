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
        newSmartPhrase: function (phrase, categoryId, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/surgery/smartPhrase?' + $.param(
                    {
                    }
                ),
                {
                    Phrase: phrase,
                    CategoryID: categoryId,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        editSmartPhrase: function (smartPhraseId, phrase, successCallback) {
            opflowXhr.post(
                '/api/surgery/smartPhrase?' + $.param(
                    {
                        smartPhraseId: smartPhraseId
                    }
                ),
                {
                    Phrase: phrase
                },
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        deleteSmartPhrase: function (smartPhraseId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/smartPhrase?' + $.param(
                    {
                        smartPhraseId: smartPhraseId
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        newSurgeonNote: function (phrase, flowId, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/surgery/surgeonNote?' + $.param(
                    {
                    }
                ),
                {
                    Phrase: phrase,
                    FlowID: flowId,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        deleteSurgeonNote: function (surgeonNoteId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/surgeonNote?' + $.param(
                    {
                        surgeonNoteId: surgeonNoteId
                    }
                ),
                {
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


