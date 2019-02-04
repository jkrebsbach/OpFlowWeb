/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
	'lodash',
    'opflow/model/cards',
    'text!opflow/view/card-item-edit/list.html'
], function ($, hbr, lodash, cards, listTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
	var compiledListTemplate = hbr.compile(listTemplate);

    var init = function() {

    	// Load and compile the content-app-header template for this page.
    	$('#card-edit-target').on('click', '.edit-item-btn', function (e) {
    		var $itemRow = $(e.target).closest('.item-edit-row');
    		$itemRow.find('.read-item-field').hide();
	        $itemRow.find('.edit-item-field').show();
	    });

        $('#card-edit-target').on('click', '.delete-item-btn', function (e) {
            $(e.target).closest('.item-edit-row').remove();
        });

    };

    
    // Initialize the page.
    init();

    // Public API
    return {
        showSurgeryEditCard: function (surgeonId, cardId) {
        	cards.getCardItems(cardId, function (items) {
        		var groups = _.groupBy(items, 'ItemType');
        		var groupData = new Array();
	            groupData.push({
	                GroupName: 'Equipment',
	                Items: groups.EQUIPMENT
	            });
	            groupData.push({
	                GroupName: 'Instrument',
	                Items: groups.INSTRUMENT
	            });
	            groupData.push({
	                GroupName: 'Medication',
	                Items: groups.MEDICATION
	            });
	            groupData.push({
	                GroupName: 'Supply',
	                Items: groups.SUPPLY
	            });

	            $('#card-edit-target').html(compiledListTemplate(groupData));
            });
        }
    }
});