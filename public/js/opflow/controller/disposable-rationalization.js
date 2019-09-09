/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'downloadjs',
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/model/item-rationalization',
        'text!opflow/view/item-rationalization/watch-list-modal-template.html', 
        'text!opflow/view/item-rationalization/watch-list-modal-item-list.html',
        'text!opflow/view/item-rationalization/item-configuration-header.html',  
        'text!opflow/view/item-rationalization/item-configuration-item-list.html',  
        'text!opflow/view/item-rationalization/item-audit-list.html', 
        'text!opflow/view/item-rationalization/item-audit-search-modal.html', 
        'text!opflow/view/item-rationalization/item-audit-case-list.html',
        'text!opflow/view/item-rationalization/card-hierarchy-header.html', 
        'text!opflow/view/item-rationalization/card-hierarchy-list.html'], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        itemRationalization, 
        editModalTemplate, editWatchListTemplate, configurationHeaderTemplate, configurationItemListTemplate,  
        auditListTemplate, auditSearchModal, auditCaseListTemplate,
        cardHeaderTemplate, cardListTemplate) {

        var compiledModalTemplate = hbr.compile(editModalTemplate);
        var compiledWatchList = hbr.compile(editWatchListTemplate);
        var compiledConfigHdr = hbr.compile(configurationHeaderTemplate);
        var compiledConfigItemList = hbr.compile(configurationItemListTemplate);
        var compiledAuditList = hbr.compile(auditListTemplate);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledCardHdr = hbr.compile(cardHeaderTemplate);
        var compiledCardList = hbr.compile(cardListTemplate);
        
        var types = null;
        var surgeons = null;
        var categories = null;

        var cardSortField = null;
        var cardSortDir = null;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#item-configuration-header').on('change', '#item-specialty-filter', filterSurgeons);
        $('#item-configuration-header').on('click', '#filter-clear-btn', clearFilter);
        $('#item-configuration-header').on('click', '#filter-refresh-btn', setupConfiguration);
        $('#item-configuration-header').on('click', '#update-watch-btn', editWatchList);
        
        $('#card-hierarchy-header').on('change', '#card-specialty-filter', filterSurgeons);
        $('#cards').on('change', '#card-category-all-chk', toggleCategoryChk);
        $('#cards').on('click', '#card-search-btn', searchCards);
        $('#cards').on('click', '.card-update-btn', updateCards);
        $('#cards').on('click', '.item-delete', deleteCategory);
        $('#cards').on('click', '.sort-arrow', sortCards);

        $('#watch-list-modal').on('click', '#watch-clear-btn', clearFilter);
        $('#watch-list-modal').on('click', '#watch-refresh-btn', filterWatchList);
        $('#watch-list-modal').on('change', '.proposal-count-switch', toggleCountNeeded);
        
        $('#audits').on('click', '.add-case-btn', showSearchAuditCase);
        $('#counts').on('click', '.add-case-btn', showSearchCountCase);

        $('#audits, #counts').on('click', '.audit-update-btn', updateAudits);
        $('#audits, #counts').on('click', '.audit-export-btn', exportAuditsCsv);
        $('#audits, #counts').on('click', '.case-audited-btn', auditCase);
        $('#audits, #counts').on('click', '.delete-audit-btn', deleteAudit);
        
        $('#item-audit-modal').on('click', '.audit-case-search-btn', searchAuditCase);
        $('#item-audit-modal').on('click', '.add-selected-cases-btn', addAuditCase);
        
        refreshPage();
    };

    var refreshPage = function () {

        itemRationalization.getSummary(function(data) {
            types = data.Types;
            surgeons = data.Surgeons;
            categories = data.Categories;
            
            $('#item-configuration-list #tray-audit-list').html(compiledAuditList({target: 'A', data: data.Audits}));
            $('#item-configuration-list #tray-count-list').html(compiledAuditList({target: 'C', data: data.Counts}));

            $('#item-configuration-header').html(compiledConfigHdr(data));
            $('#card-hierarchy-header').html(compiledCardHdr(data));

            $('#watch-list-modal').html(compiledModalTemplate(data));
            $('#item-audit-modal').html(compiledAuditSearch(data));
            
            $('#audit-summary-start-date').val(moment().format('M/D/YYYY'));
            $('#audit-summary-end-date').val(moment().add(3, 'M').format('M/D/YYYY'));
            
            var today = moment().format('M/D/YYYY');
            $('.today-default').val(today);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });
        });
    };

        var setupConfiguration = function() {
            var configurationTab = $('#item-configuration-list .nav-tabs li.active a').attr('href');

            $('#item-configuration-list #items').text('Loading ...');

            var specialtyId = $('#item-specialty-filter').val();
            var surgeonId = $('#item-surgeon-filter').val();
            var minCost = $('#item-min-cost').val();
            var maxCost = $('#item-max-cost').val();

            itemRationalization.getItems(specialtyId, surgeonId, minCost, maxCost, function(data) {
                var activeInstruments = _.filter(data.Instruments, instrument => instrument.HistoryType == null);
                data.Quantity = _.sumBy(activeInstruments, 'Quantity');
                data.SourceQty = _.sumBy(activeInstruments, 'SourceQty');

                data.Types = types;
                
                $('#item-configuration-list #items').html(compiledConfigItemList(data));
                
                $.each($('select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

                if (configurationTab != null) {
                    $('#tray-configuration-list a[href="' + configurationTab + '"]').tab('show');
                }
            });
        };

        var editWatchList = function(e) {
            $('#watch-list-modal').modal('show');
        };

        var clearFilter = function() {
            $('.item-filter').val('');
            $('#item-min-cost').val('1000');
            $('#watch-min-cost').val('1000');

            filterSurgeons();
        };

        var filterSurgeons = function() {
            var $filterBar = $(this).closest('.filter-bar');
            var $surgeonSelect = $filterBar.find('.surgeon-filter');
            var specialtyId = $(this).val();
            
            $surgeonSelect.empty();

            $.each(surgeons, function(idx, surgeon) {
                if (specialtyId != '' && !specialtyId.includes(surgeon.SpecialtyID.toString())) {
                    return true;
                }

                var surgData = new Option( surgeon.Title + ' ' + surgeon.LastName + ', ' + surgeon.FirstName, surgeon.UserID, false, false);
                $surgeonSelect.append(surgData);
            });
            
            $surgeonSelect.val('');
        };

        var filterWatchList = function() {
            var itemName = $('#watch-description').val();
            var minCost = $('#watch-min-cost').val();
            var maxCost = $('#watch-max-cost').val();
            
            $('#watch-list-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            itemRationalization.searchItems(itemName, minCost, maxCost, function(data) {
                $('#please-wait-modal').modal('hide');
                $('#watch-list-modal').modal('show');

                $('#watch-list-pnl').html(compiledWatchList(data));
            });
        };

        var toggleCountNeeded = function(e) {
            var $toggle = $(this);
            var itemId = $toggle.data('item-id');
            var countNeeded = $toggle.is(':checked');

            itemRationalization.setCountNeeded(itemId, countNeeded, function(data) {
               // no action needed 
            });
        };

        var toggleCategoryChk = function() {
            var checked = this.checked;

            $.each($('.card-category-chk'), function(idx, dom) {
                dom.checked = checked;
            });
        };

        var searchCards = function() {
            var specialtyId = $('#card-specialty-filter').val();
            var surgeonId = $('#card-surgeon-filter').val();
            var cardName = $('#card-name-filter').val();
            var hierarchyLevel = $('#card-hierarchy-filter').val();
            var cardCategoryId = $('#card-category-filter').val();
            
            $('#please-wait-modal').modal('show');
            itemRationalization.getCardCategories(specialtyId, surgeonId, cardName, hierarchyLevel, cardCategoryId, cardSortField, cardSortDir, function(data) {
                $('#please-wait-modal').modal('hide');

                var context = {
                    Cards: data,
                    Categories: categories
                };
                $('#card-hierarchy-list').html(compiledCardList(context));
            });
        };

        var updateCards = function(e) {
            e.preventDefault();

            var $card = $('#cards');
            var hierarchyLevel = $card.find('#card-hierarchy').val();
            var categoryId = $card.find('#card-category').val();

            if (categoryId == '') {
                alert('No category selected');
                return;
            }

            var cardList = new Array();
            $.each($card.find('.card-category-chk'), function(idx, dom) {
                if (dom.checked) {
                    var cardId = $(dom).data('card-id');
                    cardList.push(cardId);
                }
            });
            
            if (cardList.length == 0) {
                alert('No cards selected');
                return;
            }

            $('#please-wait-modal').modal('show');
            itemRationalization.updateCardCategoryXRefs(hierarchyLevel, categoryId, cardList, function(data) {
                // refresh card list
                searchCards();
            });
        };

        var deleteCategory = function(e) {
            e.preventDefault();

            var id = $(this).data('id');
            var $xref = $(this).closest('.card-category-xref');

            var proceed = confirm('Delete this category assignment?');
            if (!proceed)
                return;

            $('#please-wait-modal').modal('show');
            itemRationalization.deleteCardCategoryXRef(id, function(data) {
                $('#please-wait-modal').modal('hide');
                $xref.remove();
            });
        };

        var sortCards = function (e) {
            e.preventDefault();

            var $target = $(this);
            cardSortField = $target.data('sort-by');
            cardSortDir = $target.data('sort-dir');

            searchCards();
        };

        var showSearchAuditCase = function() {
            $('#item-audit-modal').find('.modal-title').text('Add Case for Audit');
            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'A');
            $('#item-audit-modal').modal('show');
        };

        var showSearchCountCase = function() {
            $('#item-audit-modal').find('.modal-title').text('Add Case for Counting');
            $('.audit-case-search-btn').data('target', 'C');
            $('.add-selected-cases-btn').data('target', 'C');
            $('#item-audit-modal').modal('show');
        };

        var searchAuditCase = function() {
            var specialtyId = $('.audit-case-specialty').val();
            var itemName = $('.audit-case-item').val();
            var surgeonId = $('.audit-case-surgeon').val();
            var cardId = $('.audit-case-card').val();
            var beginDate = $('.audit-case-begin-date').val();
            var endDate = $('.audit-case-end-date').val();
            var target = $(this).data('target');
            
            itemRationalization.searchAuditCase(specialtyId, itemName, surgeonId, cardId, beginDate, endDate, function(data) {
                var context = {
                    target: target,
                    data: data
                };

                $('#tray-audit-search-pnl').html(compiledAuditCaseList(context));
            });
        };

        var addAuditCase = function() {
            var surgeries = new Array();
            var target = $(this).data('target');

            var $surgeryRow = $('#item-audit-modal').find('.select-case-chk:checked');
            $.each($surgeryRow, function(idx, dom) {
                var $chk = $(dom);
                surgeries.push($chk.data('surgery-id'));
            });

            if (surgeries.length == 0) {
                alert('No surgeries selected');
                return;
            }
            
            $('#item-audit-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            itemRationalization.addAuditCase(surgeries, target, function(data) {
                $('#please-wait-modal').modal('hide');
                var context = { target: target, data: data };
                
                if (target == 'A')
                    $('#item-configuration-list #tray-audit-list').html(compiledAuditList(context));
                else
                    $('#item-configuration-list #tray-count-list').html(compiledAuditList(context));
            });
        };

        var updateAudits = function(e) {
            e.preventDefault();

            var target = $(this).data('target');

            var audits = new Array();
            var $auditPanel = $(this).closest('.tab-pane').find('.audit-summary-row');
            $.each($auditPanel, function(idx, dom) {
                var surgeryId = $auditPanel.data('surgery-id');
                var comment = $auditPanel.find('.comments').val();

                audits.push({
                    SurgeryID: surgeryId,
                    Comment: comment
                });
            });

            itemRationalization.updateAudits(audits, target, function(data) {
                alert('Saved');
            });
        };
        
        var exportAuditsCsv = function(e) {
            e.preventDefault();

            var target = $(this).data('target');
            
            itemRationalization.exportAudits(target, function(data) {
                var filename = 'DisposableExport.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var auditCase = function(e) {
            e.preventDefault();

            var $targetAudit = $(this);
            var target = $targetAudit.data('target');
            var surgeryId = $targetAudit.data('surgery-id');
            
            itemRationalization.finishAudit(surgeryId, target, function(data) {
                refreshPage();
            });
        };

        var deleteAudit = function(e) {
            e.preventDefault();

            var $targetButton = $(this);
            var $targetAudit = $targetButton.closest('.audit-summary-row');
            var target = $targetButton.data('target');
            var surgeryId = $targetButton.data('surgery-id');

            var proceed = confirm('Delete this audit?');

            if (!proceed)
                return;
            
            itemRationalization.deleteAudit(surgeryId, target, function(data) {
                $targetAudit.hide();
            });
        };
    
        // Initialize the page.
        init();

    // Public API
    return {};
});