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
         * Create new smart phrase
         */
        newSmartPhrase: function (phrase, categoryId, userId, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/flow/smartPhrase?' + $.param(
                    {
                    }
                ),
                {
                    Phrase: phrase,
                    CategoryID: categoryId,
                    UserID: userId,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * add smart phrase to flow
         */
        addFlowSmartPhrase: function (flowId, smartPhraseId, successCallback) {
            opflowXhr.put(
                '/api/flow/flowSmartPhrase?' + $.param(
                    {
                        flowId: flowId,
                        smartPhraseId: smartPhraseId
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * add smart phrase to surgery
         */
        addSurgerySmartPhrase: function (surgeryId, smartPhraseId, successCallback) {
            opflowXhr.put(
                '/api/flow/surgerySmartPhrase?' + $.param(
                    {
                        surgeryId: surgeryId,
                        smartPhraseId: smartPhraseId
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Edit smart phrase
         */
        editSmartPhrase: function (smartPhraseId, phrase, successCallback) {
            opflowXhr.post(
                '/api/flow/smartPhrase?' + $.param(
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
         * Delete smart phrase
         */
        deleteSmartPhrase: function (smartPhraseId, successCallback) {
            opflowXhr.delete(
                '/api/flow/smartPhrase?' + $.param(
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
        newFlowImage: function (flowId, stepId, roleId, comment, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/flow/flowImage?' + $.param(
                    {
                        FlowID: flowId,
                        StepID: stepId,
                        RoleID: roleId,
                        Comment: comment
                    }),
                filePayload,
                successCallback
            );
        },

        /**
         * Edit smart phrase
         */
        editFlowImage: function (flowImageId, flowImage, successCallback) {
            opflowXhr.post(
                '/api/flow/flowImage?' + $.param(
                    {
                        flowImageId: flowImageId
                    }
                ),
                {
                    FlowImage: flowImage
                },
                successCallback
            );
        },

        /**
         * Delete smart phrase
         */
        deleteFlowImage: function (flowImageId, flowId, successCallback) {
            opflowXhr.delete(
                '/api/flow/flowImage?' + $.param(
                    {
                        flowImageId: flowImageId,
                        flowId: flowId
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
                '/api/flow/surgeonNote?' + $.param(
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
                '/api/flow/surgeonNote?' + $.param(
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
                '/api/flow/flowFeedback?' + $.param(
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


