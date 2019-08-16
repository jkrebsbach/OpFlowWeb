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
        'text!opflow/view/tray-rationalization/tray-audit-list.html', 
        'text!opflow/view/tray-rationalization/tray-count-list.html', 
        'text!opflow/view/tray-rationalization/tray-approval-template.html', 
        'text!opflow/view/item-rationalization/item-audit-search-modal.html', 
        'text!opflow/view/item-rationalization/item-audit-case-list.html', 
        'text!opflow/view/tray-rationalization/tray-audit-summary-header.html', 
        'text!opflow/view/tray-rationalization/tray-audit-summary-list.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2,
        itemRationalization,  
        editModalTemplate, editWatchListTemplate,
        configurationHeaderTemplate, configurationItemListTemplate,  
        auditListTemplate, countListTemplate, approvalTemplate,  
        auditSearchModal, auditCaseListTemplate, auditHeaderTemplate, auditSummaryListTemplate) {

        var compiledModalTemplate = hbr.compile(editModalTemplate);
        var compiledWatchList = hbr.compile(editWatchListTemplate);
        var compiledConfigHdr = hbr.compile(configurationHeaderTemplate);
        var compiledConfigItemList = hbr.compile(configurationItemListTemplate);
        var compiledAuditList = hbr.compile(auditListTemplate);
        var compiledCountList = hbr.compile(countListTemplate);
        var compiledApprovalTemplate = hbr.compile(approvalTemplate);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledAuditHdr = hbr.compile(auditHeaderTemplate);
        var compiledAuditSummaryList = hbr.compile(auditSummaryListTemplate);

        var proposals = null;
        var specialties = null;
        var types = null;
        var collections = null;
        var surgeons = null;
        
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#item-configuration-header').on('change', '#item-specialty-filter', filterSurgeons);
        $('#item-configuration-header').on('click', '#filter-clear-btn', clearFilter);
        $('#item-configuration-header').on('click', '#filter-refresh-btn', setupConfiguration);
        $('#item-configuration-header').on('click', '#update-watch-btn', editWatchList);
        
        $('#watch-list-modal').on('click', '#watch-clear-btn', clearFilter);
        $('#watch-list-modal').on('click', '#watch-refresh-btn', filterWatchList);
        $('#watch-list-modal').on('change', '.proposal-count-switch', toggleCountNeeded);
        
        $('#audits').on('click', '.add-case-btn', showSearchAuditCase);
        $('#counts').on('click', '.add-case-btn', showSearchCountCase);
        
        $('#item-audit-modal').on('click', '.audit-case-search-btn', searchAuditCase);
        $('#item-audit-modal').on('click', '.add-selected-cases-btn', addAuditCase);
        
        refreshPage();
    };

    var refreshPage = function () {

        itemRationalization.getSummary(function(data) {
            proposals = data.Proposals;
            specialties = data.Specialties;
            types = data.Types;
            surgeons = data.Surgeons;
            collections = data.Collections;
            
            $('#item-configuration-list #tray-audit-list').html(compiledAuditList(data));
            $('#item-configuration-list #tray-count-list').html(compiledCountList(data));
            
            $('#item-configuration-header').html(compiledConfigHdr(data));
            $('#tray-audit-summary-header').html(compiledAuditHdr(data));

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
                $('#item-configuration-list #tray-approval').html(compiledApprovalTemplate(data));
                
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
            var $surgeonSelect = $('#item-surgeon-filter');
            var specialtyId = $('#item-specialty-filter').val();
            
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
                
                if (target == 'A')
                    $('#item-configuration-list #tray-audit-list').html(compiledAuditList(data));
                else
                    $('#item-configuration-list #tray-count-list').html(compiledCountList(data));
            });
        };
    
        // Initialize the page.
        init();

    // Public API
    return {};
});