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
        find: function(cardId, providerId, locationId, successCallback)
        {
            opflowXhr.get(
                '/api/flow/cardFlowList',
                {
                    cardId: cardId,
                    providerId: providerId,
                    locationId: locationId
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
        get: function(flowId, cardId, providerId, locationId, successCallback)
        {
            opflowXhr.get(
                '/api/Flow',
                {
                    flowId: flowId,
                    cardId: cardId,
                    providerId: providerId,
                    locationId: locationId
                },
                successCallback
            );
        },

        /**
         * Passes the flow instructions to the success callback.
         * @param flowId
         * @param providerId
         * @param locationId
         * @param successCallback
         */
        getInstructions: function(flowId, providerId, locationId, successCallback)
        {
            opflowXhr.get(
                '/api/flow/instructions',
                {
                    flowId: flowId,
                    providerId: providerId,
                    locationId: locationId
                },
                successCallback
            );
        },

        /**
         * Passes the flow notifications to the success callback.
         * @param flowId
         * @param stepId
         * @param providerId
         * @param locationId
         * @param successCallback
         */
        getNotifications: function(flowId, stepId, providerId, locationId, successCallback)
        {
            opflowXhr.get(
                '/api/flow/notifications',
                {
                    flowId: flowId,
                    stepId: stepId,
                    providerId: providerId,
                    locationId: locationId
                },
                successCallback
            );
        },

        /**
         * Passes the feedback for the specified flow and step to the success callback.
         * @param flowId
         * @param stepId
         * @param providerId
         * @param locationId
         * @param successCallback
         */
        getFeedback: function(flowId, stepId, providerId, locationId, successCallback)
        {
            opflowXhr.get(
                '/api/flow/feedback',
                {
                    flowId: flowId,
                    stepId: stepId,
                    providerId: providerId,
                    locationId: locationId
                },
                successCallback
            );
        },

        /**
         * Passes content to the success callback.
         * @param flowId
         * @param surgeryId
         * @param providerId
         * @param locationId
         * @param successCallback
         */
        getContent: function(flowId, surgeryId, providerId, locationId, successCallback)
        {
            opflowXhr.get(
                '/api/flow/content',
                {
                    flowId: flowId,
                    surgeryId: surgeryId,
                    providerId: providerId,
                    locationId: locationId
                },
                successCallback
            );
        },

        /**
         * Saves the provided Flow object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the Flow having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        },

        /**
         * Map roles to enum values
         */
        feedbackRoleEnum: {
            SURGEON:            1,
            CIRCULATOR:         2,
            SCRUB_TECH:         3,
            CRNA:               4,
            PA:                 5,
            FRONT_DESK:         7,
            SCHEDULE:           8,
            ADMINISTRATION:     9,
            REPRESENTATIVE:     10,
            ANESTHESIOLOGIST:   11
        }
    };
});