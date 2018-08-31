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

        getSmartPhraseAdmin: function(successCallback) {
            opflowXhr.get(
                '/api/flow/smartPhraseAdmin',
                {
                },
                successCallback
            );
        },

        getSmartPhrases: function (categoryId, specialtyId, userId, successCallback) {
            opflowXhr.get(
                '/api/flow/smartPhrases',
                {
                    categoryId: categoryId,
                    specialtyId: specialtyId,
                    userId: userId
                },
                successCallback
            );
        },

        saveCaseNotes: function (surgeryId, caseNotes, successCallback) {
            opflowXhr.put(
                '/api/surgery/caseNotes?' + $.param(
                {
                    surgeryId: surgeryId
                }),
                {
                    CaseNotes: caseNotes
                },
                successCallback
            );
        },

        /**
         * Get flow image
         */
        getFlowImage: function (flowId, flowImageId, successCallback) {
            opflowXhr.withErrorHandler(
                'get',
                '/api/image/flowImage?' + $.param(
                    {
                        flowId: flowId,
                        flowImageId: flowImageId
                    }),
                {},
                successCallback,
                successCallback
            );
        },

        /**
         * Get surgery image
         */
        getSurgeryImage: function (surgeryId, surgeryImageId, successCallback) {
            opflowXhr.withErrorHandler(
                'get',
                '/api/image/surgeryImage?' + $.param(
                    {
                        surgeryId: surgeryId,
                        surgeryImageId: surgeryImageId
                    }),
                {},
                successCallback,
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        newSmartPhrase: function (phrase, categoryId, userId, stepId, roleId, successCallback) {
            opflowXhr.post(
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
         * Create new smart phrase
         */
        newFlowSmartPhrase: function (phrase, categoryId, userId, stepId, roleId, flowId, successCallback) {
            opflowXhr.post(
                '/api/flow/smartPhrase?' + $.param(
                    {
                    }
                ),
                {
                    Phrase: phrase,
                    CategoryID: categoryId,
                    UserID: userId,
                    StepID: stepId,
                    RoleID: roleId,
                    FlowID: flowId
                },
                successCallback
            );
        },

        /**
         * Create new smart phrase
         */
        newSurgerySmartPhrase: function (phrase, categoryId, userId, stepId, roleId, surgeryId, successCallback) {
            opflowXhr.post(
                '/api/flow/smartPhrase?' + $.param(
                    {
                    }
                ),
                {
                    Phrase: phrase,
                    CategoryID: categoryId,
                    UserID: userId,
                    StepID: stepId,
                    RoleID: roleId,
                    SurgeryID: surgeryId
                },
                successCallback
            );
        },

        /**
         * Edit smart phrase
         */
        editSmartPhrase: function (smartPhraseId, phrase, categoryId, userId, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/flow/smartPhrase?' + $.param(
                    {
                        smartPhraseId: smartPhraseId
                    }
                ),
                {
                    Phrase: phrase,
                    CategoryId: categoryId,
                    UserId: userId,
                    StepId: stepId,
                    RoleId: roleId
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
         * add smart phrase to flow
         */
        addFlowPhrase: function (flowId, smartPhraseId, stepId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/flow/flowPhrase?' + $.param(
                    {
                        flowId: flowId,
                        smartPhraseId: smartPhraseId,
                        stepId: stepId
                    }
                ),
                {
                },
                successCallback,
                errorCallback
            );
        },

        /**
         * delete smart phrase from flow
         */
        deleteFlowPhrase: function (flowId, smartPhraseId, successCallback) {
            opflowXhr.delete(
                '/api/flow/flowPhrase?' + $.param(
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
        addSurgeryPhrase: function (surgeryId, smartPhraseId, stepId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/surgery/surgeryPhrase?' + $.param(
                    {
                        surgeryId: surgeryId,
                        smartPhraseId: smartPhraseId,
                        stepId: stepId
                    }
                ),
                {
                },
                successCallback,
                errorCallback
            );
        },

        /**
         * delete smart phrase from surgery
         */
        deleteSurgeryPhrase: function (surgeryId, smartPhraseId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/surgeryPhrase?' + $.param(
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
         * Uplodate new flow image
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
         * Delete flow image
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
         * Post revisions to flow image
         */
        updateFlowImage: function (flowImageId, comment, stepId, roleId, successCallback) {
            opflowXhr.post(
                '/api/flow/flowImage?' + $.param(
                    {
                        flowImageId: flowImageId
                    }
                ),
                {
                    Comment: comment,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Post revisions to flow image
         */
        rotateFlowImage: function (flowImageId, flowId, direction, successCallback) {
            opflowXhr.put(
                '/api/flow/rotateFlowImage?' +
                $.param(
                    {
                        flowImageId: flowImageId,
                        flowId: flowId,
                        direction: direction
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Uplodate new case image
         */
        newSurgeryImage: function (surgeryId, stepId, roleId, comment, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/surgery/surgeryImage?' + $.param(
                    {
                        SurgeryID: surgeryId,
                        StepID: stepId,
                        RoleID: roleId,
                        Comment: comment
                    }),
                filePayload,
                successCallback
            );
        },

        /**
         * Delete case image
         */
        deleteSurgeryImage: function (surgeryImageId, surgeryId, successCallback) {
            opflowXhr.delete(
                '/api/surgery/surgeryImage?' + $.param(
                    {
                        surgeryImageId: surgeryImageId,
                        surgeryId: surgeryId
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Post revisions to case image
         */
        updateSurgeryImage: function (surgeryImageId, comment, stepId, roleId, successCallback) {
            opflowXhr.post(
                '/api/surgery/surgeryImage?' + $.param(
                    {
                        surgeryImageId: surgeryImageId
                    }
                ),
                {
                    Comment: comment,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Post revisions to case image
         */
        rotateSurgeryImage: function (surgeryImageId, surgeryId, direction, successCallback) {
            opflowXhr.put(
                '/api/surgery/rotateSurgeryImage?' + $.param(
                    {
                        surgeryImageId: surgeryImageId,
                        surgeryId: surgeryId,
                        direction: direction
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
            opflowXhr.post(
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
         * Delete flow feedback
         */
        deleteActionItem: function (flowFeedbackId, successCallback) {
            opflowXhr.delete(
                '/api/flow/flowfeedback?' + $.param(
                    {
                        flowFeedbackId: flowFeedbackId
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Post revisions to debrief
         */
        updateFlowPhrase: function (flowId, smartPhraseId, comment, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/flow/flowPhrase?' + $.param(
                    {
                        flowId: flowId,
                        smartPhraseId: smartPhraseId
                    }
                ),
                {
                    Comments: comment,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Post revisions to debrief
         */
        updateSurgeryPhrase: function (surgeryId, surgeryPhraseId, comment, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/surgery/surgeryPhrase?' + $.param(
                    {
                        surgeryId: surgeryId,
                        surgeryPhraseId: surgeryPhraseId
                    }
                ),
                {
                    Comments: comment,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Post revisions to debrief
         */
        updateSurgeonNote: function (surgeonNoteId, comment, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/surgery/surgeonNote?' + $.param(
                    {
                        surgeonNoteId: surgeonNoteId
                    }
                ),
                {
                    Comments: comment,
                    StepID: stepId,
                    RoleID: roleId
                },
                successCallback
            );
        },

        /**
         * Post revisions to debrief
         */
        updateDebrief: function (surgeryPhraseId, stepId, roleId, successCallback) {
            opflowXhr.put(
                '/api/surgery/debrief?' + $.param(
                    {
                        surgeryPhraseId: surgeryPhraseId,
                        stepId: stepId,
                        roleId: roleId
                    }
                ),
                {
                },
                successCallback
            );
        }
    };
});


