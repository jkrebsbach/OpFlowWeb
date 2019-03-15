define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function flow() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Flow object.
         * @return Card
         */
        new: function() {
            return flow();
        },

        /**
         * Passes an array of Flow objects to the success callback.
         * @param int cardId
         * @param int providerId
         * @param int locationId
         * @param function successCallback
         */
        find: function(cardId, successCallback)
        {
            opflowXhr.get(
                '/api/flow/cardFlowList',
                {
                    cardId: cardId
                },
                successCallback
           );
        },

        /**
         * Passes an array of Flow objects valid for the specified surgery to the success callback function.
         * The API returns the currently selected flow for the surgery first, followed by the others.
         * @param successCallback
         */
        findBySurgery: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/flows',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Passes the Flow object having the specified id to the success callback.
         * @param flowId
         * @param cardId
         * @param providerId
         * @param locationId
         * @param function successCallback
         */
        get: function(flowId, successCallback)
        {
            opflowXhr.get(
                '/api/Flow',
                {
                    flowId: flowId
                },
                successCallback
            );
        },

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
         * Passes the flow timings for flow steps of current surgery to the success callback.
         * @param flowId
         * @param successCallback
         */
        getSurgeryTimings: function (flowId, surgeryId, successCallback) {
            opflowXhr.get(
                '/api/flow/surgerytimings',
                {
                    flowId: flowId,
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Return list of available steps to select when creating flow step assignments
         * @param flowId
         * @param successCallback
         */
        getSteps: function (successCallback) {
            opflowXhr.get(
                '/api/flow/steps',
                {
                },
                successCallback
            );
        },

        /**
         * Passes the flow details to the success callback.
         * @param flowId
         * @param successCallback
         */
        getDetails: function (flowId, surgeryId, successCallback) {
            opflowXhr.get(
                '/api/flow/details',
                {
                    flowId: flowId,
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Passes the flow details to the success callback.
         * @param flowId
         * @param successCallback
         */
        getDetailsWithoutSurgery: function(flowId, successCallback) {
            opflowXhr.get(
                '/api/flow/details',
                {
                    flowId: flowId
                },
                successCallback
            );
        },

        /**
         * Adds a flow instruction to the specified flow and step.
         * @param flowId
         * @param smartPhraseId
         * @param stepId
         * @param successCallback
         */
        addInstruction: function(flowId, smartPhraseId, stepId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/flow/flowPhrase?' +
                $.param(
                    {
                        flowId: flowId,
                        smartPhraseId: smartPhraseId,
                        stepId: stepId
                    }
                ),
                {},
                successCallback,
                errorCallback
            );
        },

        /**
         * Batch adds the specified step-smartPhrases to the specified flow..
         * @param flowIds           int
         * @param smartPhraseId     array
         * @param stepId            int
         * @param successCallback   function
         * @param errorCallback     function
         */
        addBatchInstructions: function(flowId, smartPhraseIds, stepId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/flow/flowPhraseBatch?' +
                $.param(
                    {
                        flowId: flowId,
                        stepId: stepId
                    }
                ),
                {
                    IDList: smartPhraseIds
                },
                successCallback,
                errorCallback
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

        copyImage: function(flowId, flowImageId, stepId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/flow/copyImage?' +
                $.param(
                    {
                        flowId: flowId,
                        flowImageId: flowImageId,
                        stepId: stepId
                    }
                ),
                {},
                successCallback,
                errorCallback
            );
        },

        copyBatchImages: function(flowId, flowImageIds, stepId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'post',
                '/api/flow/copyImageBatch?' +
                $.param(
                    {
                        flowId: flowId,
                        stepId: stepId
                    }
                ),
                {
                    IDList: flowImageIds
                },
                successCallback,
                errorCallback
            );
        },

        /**
         * Removes an instruction from a flow.
         * @param flowId
         * @param smartPhraseId
         * @param successCallback
         */
        removeInstruction: function(flowId, smartPhraseId, successCallback) {
            opflowXhr.delete(
                '/api/flow/flowPhrase?' + $.param(
                    {
                        flowId: flowId,
                        smartPhraseId: smartPhraseId
                    }
                ),
                {},
                successCallback
            );
        },

        /**
         * Saves the provided Flow object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        createNotification: function (flowId, stepId, notificationType,
            messageText, messageUser, messageRole, messageSms, messageEmail, successCallback) {
            opflowXhr.post(
                '/api/flow/notification?' +
                $.param(
                    {
                        flowId: flowId
                    }
                ),
                {
                    StepID: stepId,
                    NotificationType: notificationType,
                    Message: messageText,
                    SmsNumber: messageSms,
                    EmailAddress: messageEmail,
                    MessagingUserID: messageUser,
                    MessagingRoleID: messageRole
                },
                successCallback
            );
        },

        /**
         * Saves the provided Flow object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        editNotification: function (flowNotificationId,
            messageText, stepId, messageUser, messageRole, messageSms, messageEmail, successCallback) {
            opflowXhr.put(
                '/api/flow/notification?' +
                $.param(
                    {
                        flowNotificationId: flowNotificationId
                    }
                ),
                {
                    Message: messageText,
                    StepID: stepId,
                    SmsNumber: messageSms,
                    EmailAddress: messageEmail,
                    MessagingUserID: messageUser,
                    MessagingRoleID: messageRole
                },
                successCallback
            );
        },

        /**
         * Saves the provided Flow object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        deleteNotification: function (flowNotificationId, successCallback) {
            opflowXhr.delete(
                '/api/flow/notification?' +
                $.param(
                    {
                        flowNotificationId: flowNotificationId
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Add flow steps to an existing flow.
         * @param flowId
         * @param steps
         * @param successCallback
         */
        createFlowSteps: function(flowId, steps, successCallback) {
            opflowXhr.put(
                '/api/flow/steps?flowId=' + flowId,
                { FlowSteps: steps },
                successCallback
            );
        },

        /**
         * Add flow steps to an existing flow.
         * @param flowId
         * @param steps
         * @param successCallback
         */
        editStep: function (stepId, stepDescription, stepNotification, stepTiming, successCallback) {
            opflowXhr.put(
                '/api/flow/surgerySteps?stepId=' + stepId,
                {
                    StepName: stepDescription,
                    StepNotificationType: stepNotification,
                    StepTiming: stepTiming
                },
                successCallback
            );
        },

        /**
         * Add flow steps to an existing flow.
         * @param flowId
         * @param steps
         * @param successCallback
         */
        createStep: function (stepDescription, stepNotification, stepTiming, successCallback) {
            opflowXhr.post(
                '/api/flow/surgerySteps',
                {
                    StepName: stepDescription,
                    StepNotificationType: stepNotification,
                    StepTiming: stepTiming
                },
                successCallback
            );
        },

        /**
         * Add flow steps to an existing flow.
         * @param flowId
         * @param steps
         * @param successCallback
         */
        deleteStep: function (stepId, successCallback) {
            opflowXhr.delete(
                '/api/flow/surgerySteps?stepId=' + stepId,
                {
                },
                successCallback
            );
        },

        /**
         * Creates a new flow object.
         * @param flowObject
         * @param function successCallback
         */
        save: function(flowObject, successCallback) {
            opflowXhr.post(
                '/api/Flow',
                flowObject,
                successCallback
            );
        },

        /**
         * Updates an existing card.  Include cardID as a property of the cardObject.
         * @param flowId
         * @param flowObject
         * @param successCallback
         */
        update: function(flowId, flowObject, successCallback) {
            opflowXhr.put(
                '/api/Flow/' + flowId,
                flowObject,
                successCallback
            );
        },

        /**
         * Deletes the Flow having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {
            opflowXhr.delete(
                '/api/Flow?id=' + id,
                {},
                successCallback
            );
        }

    };
});