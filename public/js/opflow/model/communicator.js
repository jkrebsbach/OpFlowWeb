define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function card() {
        return {
            CardId: null,
            ProcedureID: null,
            SpecialtyID: null,
            ProcedureDescription: null,
            CardDescription: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Card object.
         * @return Card
         */
        new: function() {
            return card();
        },

        /**
         * Passes an array of message objects to the success callback.
         * @param surgeryId surgery to filter messages against successCallback
         * @param function successCallback
         */
        findSurgeryMessages: function(surgeryId, successCallback) {
            opflowXhr.get(
                '/api/message/list',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Passes an array of Card objects to the success callback.
         * @param recipientId userId as target of communication history
         * @param function successCallback
         */
        findPersonalMessages: function (recipientId, successCallback) {
            opflowXhr.get(
                '/api/message/list',
                {
                    recipientId: recipientId
                },
                successCallback
            );
        },

        /**
         * Returns all active communications for a particular user
         * @param function successCallback
         */
        findMessageGroups: function (successCallback) {
            opflowXhr.get(
                '/api/message/groups',
                {
                },
                successCallback
            );
        },

        /**
         * Passes the Card object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {

        },

        /**
         * Saves the provided card object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the card having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        }
    };
});